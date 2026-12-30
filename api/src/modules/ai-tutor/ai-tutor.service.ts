import { Injectable, NotFoundException, ForbiddenException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { ConfigService } from '@nestjs/config';
import { Model, Types } from 'mongoose';
import { AiInteraction, AiInteractionDocument } from './ai-interaction.schema';
import { WritingSession, WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { scrubPii } from './guardrails/pii-scrubber';
import { runSocraticAgent } from './agents/socratic.agent';

@Injectable()
export class AiTutorService {
  constructor(
    @InjectModel(AiInteraction.name) private interactionModel: Model<AiInteractionDocument>,
    @InjectModel(WritingSession.name) private sessionModel: Model<WritingSessionDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    private configService: ConfigService,
  ) {}

  async generateHint(
    dto: { sessionId: string; currentText?: string; pauseDurationMs?: number },
    user: AuthUser,
  ) {
    if (!Types.ObjectId.isValid(dto.sessionId)) {
      throw new NotFoundException('Writing session not found');
    }
    const session = await this.sessionModel.findOne({ _id: dto.sessionId, deletedAt: null }).exec();
    if (!session) throw new NotFoundException('Writing session not found');

    const assignment = await this.assignmentModel.findById(session.assignmentId).exec();
    const rawText = dto.currentText !== undefined ? dto.currentText : session.currentText || session.ocrText;

    // 1. GDPR PII Scrubber Guardrail
    const scrubResult = scrubPii(rawText || '');

    // 2. Context Analyzer + Socratic Feedback Agent (strictly no essay writing)
    const { output, provider } = await runSocraticAgent({
      scrubbedText: scrubResult.scrubbedText,
      assignmentTitle: assignment?.title || 'Essay Draft',
      instructions: assignment?.instructions || '',
      language: assignment?.language || 'English',
      pauseDurationMs: dto.pauseDurationMs || 0,
      apiKey: this.configService.get<string>('openai.apiKey'),
      baseUrl: this.configService.get<string>('openai.baseUrl'),
      model: this.configService.get<string>('openai.model'),
    });

    const interaction = new this.interactionModel({
      sessionId: session._id,
      studentId: new Types.ObjectId(user.userId),
      studentTextContext: scrubResult.scrubbedText.slice(0, 600),
      aiHintResponse: {
        guidingQuestions: output.guidingQuestions,
        structuralHint: output.structuralHint,
        focusArea: output.focusArea,
        encouragement: output.encouragement,
      },
      interventionType: output.interventionType,
      piiRedactionsCount: scrubResult.redactionsCount,
      provider,
    });

    const saved = await interaction.save();

    session.revisionHistory.push({
      timestamp: Date.now(),
      action: 'hint_requested',
      textSnapshot: rawText || '',
      pauseDuration: dto.pauseDurationMs || 0,
      note: `Socratic hint: ${output.focusArea}`,
    });
    await session.save();

    return {
      ...saved.toObject(),
      id: saved._id.toString(),
      redactedTypes: scrubResult.redactedTypes,
    };
  }

  async findAll(user: AuthUser) {
    const filter: any = { deletedAt: null };
    if (user.role === 'student') {
      filter.studentId = new Types.ObjectId(user.userId);
    }
    const items = await this.interactionModel
      .find(filter)
      .populate({
        path: 'sessionId',
        select: 'assignmentId wordCount status',
        populate: { path: 'assignmentId', select: 'title subject' },
      })
      .sort({ createdAt: -1 })
      .limit(100)
      .exec();
    return items.map((i) => ({ ...i.toObject(), id: i._id.toString() }));
  }

  async findBySession(sessionId: string) {
    if (!Types.ObjectId.isValid(sessionId)) return [];
    const items = await this.interactionModel
      .find({ sessionId: new Types.ObjectId(sessionId), deletedAt: null })
      .sort({ createdAt: -1 })
      .exec();
    return items.map((i) => ({ ...i.toObject(), id: i._id.toString() }));
  }

  async remove(id: string, user: AuthUser) {
    const item = await this.interactionModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!item) throw new NotFoundException('Hint not found');
    if (user.role === 'student' && item.studentId.toString() !== user.userId) {
      throw new ForbiddenException('You can only delete your own hints.');
    }
    item.deletedAt = new Date();
    await item.save();
    return { message: 'AI hint deleted.', id };
  }
}
