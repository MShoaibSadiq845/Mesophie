import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import * as crypto from 'crypto';
import OpenAI from 'openai';
import { WritingSession, WritingSessionDocument } from './writing-session.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateSessionDto, OcrRequestDto, UpdateSessionDto } from './dto/writing-session.dto';
import { AnalyticsService } from '../analytics/analytics.service';

@Injectable()
export class WritingSessionsService {
  private readonly logger = new Logger(WritingSessionsService.name);

  constructor(
    @InjectModel(WritingSession.name) private sessionModel: Model<WritingSessionDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    private configService: ConfigService,
    private analyticsService: AnalyticsService,
  ) {}

  private countWords(text: string): number {
    if (!text || !text.trim()) return 0;
    return text.trim().split(/\s+/).length;
  }

  async createOrResume(dto: CreateSessionDto, user: AuthUser) {
    if (!Types.ObjectId.isValid(dto.assignmentId)) {
      throw new NotFoundException('Assignment not found');
    }
    const assignment = await this.assignmentModel.findOne({ _id: dto.assignmentId, deletedAt: null }).exec();
    if (!assignment) throw new NotFoundException('Assignment not found');
    if (user.role === 'student') {
      if (!user.classroomId || assignment.classroomId.toString() !== user.classroomId) {
        throw new ForbiddenException('You can only start writing sessions for your own classroom.');
      }
      if (user.teacherId && assignment.teacherId.toString() !== user.teacherId) {
        throw new ForbiddenException('Access denied.');
      }
    }

    const existing = await this.sessionModel
      .findOne({
        assignmentId: new Types.ObjectId(dto.assignmentId),
        studentId: new Types.ObjectId(user.userId),
        deletedAt: null,
      })
      .exec();
    if (existing) {
      return { ...existing.toObject(), id: existing._id.toString() };
    }

    const session = new this.sessionModel({
      assignmentId: new Types.ObjectId(dto.assignmentId),
      studentId: new Types.ObjectId(user.userId),
      status: 'draft',
      currentText: '',
      ocrText: '',
      rawInkData: [],
      revisionHistory: [
        {
          timestamp: Date.now(),
          action: 'text_updated',
          textSnapshot: '',
          pauseDuration: 0,
          strokeCount: 0,
          note: 'Writing session started',
        },
      ],
      wordCount: 0,
    });
    const saved = await session.save();
    return { ...saved.toObject(), id: saved._id.toString() };
  }

  async findAll(user: AuthUser, assignmentId?: string) {
    const filter: any = { deletedAt: null };
    if (assignmentId && Types.ObjectId.isValid(assignmentId)) {
      filter.assignmentId = new Types.ObjectId(assignmentId);
    }
    if (user.role === 'student') {
      filter.studentId = new Types.ObjectId(user.userId);
    } else if (user.role === 'teacher') {
      const myAssignments = await this.assignmentModel
        .find({ teacherId: new Types.ObjectId(user.userId), deletedAt: null })
        .select('_id')
        .exec();
      const ids = myAssignments.map((a) => a._id);
      if (!assignmentId) {
        filter.assignmentId = { $in: ids };
      }
    }

    const sessions = await this.sessionModel
      .find(filter)
      .populate('assignmentId', 'title subject language targetWordCount dueDate rubricCriteria instructions')
      .populate('studentId', 'pseudonymId name role email')
      .sort({ updatedAt: -1 })
      .exec();

    return sessions.map((s) => ({
      ...s.toObject(),
      id: s._id.toString(),
    }));
  }

  async findOne(id: string, user: AuthUser) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Session not found');
    const session = await this.sessionModel
      .findOne({ _id: id, deletedAt: null })
      .populate('assignmentId', 'title subject language targetWordCount dueDate rubricCriteria instructions teacherId')
      .populate('studentId', 'pseudonymId name role email')
      .exec();
    if (!session) throw new NotFoundException('Writing session not found');

    const studentObjId = (session.studentId as any)?._id?.toString() || session.studentId?.toString();
    if (user.role === 'student' && studentObjId !== user.userId) {
      throw new ForbiddenException('You can only view your own writing session.');
    }

    return { ...session.toObject(), id: session._id.toString() };
  }

  async update(id: string, dto: UpdateSessionDto, user: AuthUser) {
    const session = await this.sessionModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!session) throw new NotFoundException('Writing session not found');
    if (user.role === 'student' && session.studentId.toString() !== user.userId) {
      throw new ForbiddenException('You can only edit your own writing session.');
    }

    if (dto.currentText !== undefined) {
      session.currentText = dto.currentText;
      session.wordCount = this.countWords(dto.currentText);
    }
    if (dto.ocrText !== undefined) {
      session.ocrText = dto.ocrText;
    }
    if (dto.rawInkData !== undefined) {
      session.rawInkData = dto.rawInkData;
    }
    if (dto.newRevisions && dto.newRevisions.length > 0) {
      session.revisionHistory.push(...dto.newRevisions);
      if (session.revisionHistory.length > 500) {
        session.revisionHistory = session.revisionHistory.slice(-500);
      }
    }
    if (dto.totalPauseMs !== undefined) {
      session.totalPauseMs = dto.totalPauseMs;
    }
    if (dto.deletionCount !== undefined) {
      session.deletionCount = dto.deletionCount;
    }

    const wasSubmitted = session.status === 'submitted';
    if (dto.status === 'submitted' && !wasSubmitted) {
      session.status = 'submitted';
      session.submittedAt = new Date();
      session.revisionHistory.push({
        timestamp: Date.now(),
        action: 'submitted',
        textSnapshot: session.currentText,
        pauseDuration: 0,
        strokeCount: session.rawInkData.length,
        note: 'Essay submitted for review',
      });
    }

    const saved = await session.save();

    if (dto.status === 'submitted' && !wasSubmitted) {
      // Trigger post-submission Error Pattern Agent & Learning Profile update
      await this.analyticsService.analyzeSubmittedSession(
        saved.studentId.toString(),
        saved.currentText || saved.ocrText,
      );
    }

    return {
      ...saved.toObject(),
      id: saved._id.toString(),
      savedAt: new Date().toISOString(),
    };
  }

  async remove(id: string, user: AuthUser) {
    const session = await this.sessionModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!session) throw new NotFoundException('Writing session not found');
    if (user.role === 'student' && session.studentId.toString() !== user.userId) {
      throw new ForbiddenException('You can only delete your own writing session.');
    }
    session.deletedAt = new Date();
    await session.save();
    return { message: 'Writing session deleted (soft delete).', id };
  }

  async convertInkToText(id: string, dto: OcrRequestDto, user: AuthUser) {
    await this.findOne(id, user);
    const strokeCount = dto.strokes?.length || 0;
    if (strokeCount === 0 && !dto.imageBase64) {
      throw new BadRequestException('No handwriting strokes found on the canvas.');
    }

    const appKey = this.configService.get<string>('myscript.appKey');
    const hmacKey = this.configService.get<string>('myscript.hmacKey');
    const apiUrl = this.configService.get<string>('myscript.apiUrl');
    const lang = dto.language === 'German' ? 'German' : 'English';
    let lastError = '';

    // 1. Try MyScript iink if configured
    if (appKey && hmacKey && strokeCount > 0) {
      try {
        const myscriptLang = lang === 'German' ? 'de_DE' : 'en_US';
        const payload = JSON.stringify({
          contentType: 'Text',
          configuration: { lang: myscriptLang },
          strokeGroups: [
            {
              strokes: dto.strokes.map((s) => ({
                x: (s.points || []).map((p: any) => p.x),
                y: (s.points || []).map((p: any) => p.y),
                t: (s.points || []).map((p: any) => p.t || Date.now()),
                p: (s.points || []).map((p: any) => p.pressure || 0.5),
              })),
            },
          ],
        });
        const hmac = crypto.createHmac('sha512', appKey + hmacKey).update(payload).digest('hex');
        const response = await fetch(apiUrl, {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'text/plain, application/json',
            applicationKey: appKey,
            hmac,
          },
          body: payload,
        });
        if (response.ok) {
          const converted = (await response.text()).trim();
          if (converted) {
            return {
              provider: 'myscript-iink',
              text: converted,
              strokeCount,
            };
          }
        } else {
          const errText = await response.text();
          lastError = `MyScript OCR failed (${response.status}): ${errText}`;
          this.logger.warn(lastError);
        }
      } catch (err: any) {
        lastError = `MyScript OCR error: ${err?.message || err}`;
        this.logger.warn(lastError);
      }
    }

    // 2. Use OpenAI Vision on the exported canvas PNG
    const openAiKey = this.configService.get<string>('openai.apiKey');
    const openAiBaseUrl = this.configService.get<string>('openai.baseUrl');
    const openAiModel = this.configService.get<string>('openai.model') || 'gpt-6-luna';

    if (openAiKey && dto.imageBase64) {
      try {
        const client = new OpenAI({
          apiKey: openAiKey,
          baseURL: (openAiBaseUrl || 'https://api.openai.com/v1').replace(/\/$/, ''),
        });
        const prompt = `Transcribe ONLY the exact handwritten ${lang} text visible in this image. Return plain text only with no commentary, no quotes, and no markdown formatting. If nothing is legible, return an empty string.`;

        let transcribed = '';
        if (openAiModel.includes('gpt-6') || openAiModel.includes('luna')) {
          const resp = await client.responses.create({
            model: openAiModel,
            input: [
              {
                role: 'user',
                content: [
                  { type: 'input_text', text: prompt },
                  { type: 'input_image', image_url: dto.imageBase64, detail: 'high' },
                ],
              },
            ],
            store: false,
          });
          transcribed = (resp.output_text || '').trim();
        } else {
          const completion = await client.chat.completions.create({
            model: openAiModel,
            messages: [
              {
                role: 'user',
                content: [
                  { type: 'text', text: prompt },
                  { type: 'image_url', image_url: { url: dto.imageBase64 } },
                ],
              },
            ],
          });
          transcribed = (completion.choices?.[0]?.message?.content || '').trim();
        }

        if (transcribed) {
          return {
            provider: 'openai-vision',
            text: transcribed,
            strokeCount,
          };
        }
        lastError = 'No legible handwriting could be recognized from the canvas.';
      } catch (err: any) {
        lastError = `OpenAI Vision OCR failed: ${err?.message || err}`;
        this.logger.error(lastError);
      }
    }

    throw new BadRequestException(
      lastError || 'Handwriting recognition failed. Please write more clearly and try again.',
    );
  }
}
