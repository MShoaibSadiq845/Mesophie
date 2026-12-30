import { Injectable } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { LearningProfile, LearningProfileDocument } from './learning-profile.schema';
import { WritingSession, WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { Classroom, ClassroomDocument } from '../classrooms/classroom.schema';
import { User, UserDocument } from '../users/user.schema';
import { AiInteraction, AiInteractionDocument } from '../ai-tutor/ai-interaction.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';

@Injectable()
export class AnalyticsService {
  constructor(
    @InjectModel(LearningProfile.name) private profileModel: Model<LearningProfileDocument>,
    @InjectModel(WritingSession.name) private sessionModel: Model<WritingSessionDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(AiInteraction.name) private interactionModel: Model<AiInteractionDocument>,
  ) {}

  async analyzeSubmittedSession(studentId: string, text: string) {
    const words = (text || '').trim().split(/\s+/).filter(Boolean);
    const sentences = (text || '').split(/[.!?]+/).filter((s) => s.trim().length > 0);
    const detected: { category: string; exampleTip: string }[] = [];

    if (words.length < 100) {
      detected.push({
        category: 'Weak Arguments',
        exampleTip: 'Expand your main claim with at least two supporting reasons or examples.',
      });
    }
    if (sentences.length < 4 || !(text || '').includes('\n')) {
      detected.push({
        category: 'Structure',
        exampleTip: 'Organize ideas into clear introduction, body, and conclusion paragraphs.',
      });
    }
    const lower = (text || '').toLowerCase();
    const hasCounter =
      lower.includes('however') ||
      lower.includes('although') ||
      lower.includes('on the other hand') ||
      lower.includes('jedoch') ||
      lower.includes('allerdings');
    if (!hasCounter) {
      detected.push({
        category: 'Critical Thinking',
        exampleTip: 'Consider adding a counter-argument and responding to it.',
      });
    }
    const longSentences = sentences.filter((s) => s.trim().split(/\s+/).length > 28);
    if (longSentences.length > 0) {
      detected.push({
        category: 'Grammar & Clarity',
        exampleTip: 'Break long run-on sentences into concise, focused statements.',
      });
    }

    let profile = await this.profileModel.findOne({ studentId: new Types.ObjectId(studentId) }).exec();
    if (!profile) {
      profile = new this.profileModel({
        studentId: new Types.ObjectId(studentId),
        recurringErrors: [],
        competencyScores: {
          argumentation: 70,
          structure: 74,
          grammar: 82,
          criticalThinking: 68,
        },
        aiSummaryReport: '',
      });
    }

    for (const err of detected) {
      const existing = profile.recurringErrors.find((e) => e.category === err.category);
      if (existing) {
        existing.count += 1;
        existing.lastSeen = new Date();
        existing.exampleTip = err.exampleTip;
      } else {
        profile.recurringErrors.push({
          category: err.category,
          count: 1,
          lastSeen: new Date(),
          exampleTip: err.exampleTip,
        });
      }
    }

    profile.competencyScores = {
      argumentation: Math.min(98, Math.max(45, (words.length >= 150 ? 84 : 68))),
      structure: Math.min(98, Math.max(45, (text || '').includes('\n') ? 85 : 66)),
      grammar: Math.min(98, Math.max(45, longSentences.length === 0 ? 88 : 72)),
      criticalThinking: Math.min(98, Math.max(45, hasCounter ? 86 : 64)),
    };

    profile.aiSummaryReport =
      detected.length === 0
        ? 'Strong submission! Clear structure, balanced argumentation, and concise sentence mechanics.'
        : `Focus areas identified: ${detected.map((d) => d.category).join(', ')}. Recommend practicing guided Socratic revision before final submission.`;

    await profile.save();
    return profile;
  }

  async getProfile(studentId: string) {
    if (!Types.ObjectId.isValid(studentId)) return null;
    const profile = await this.profileModel.findOne({ studentId: new Types.ObjectId(studentId) }).exec();
    if (profile) return profile;
    return {
      studentId,
      recurringErrors: [
        { category: 'Argument Structure', count: 3, lastSeen: new Date(), exampleTip: 'Tie each paragraph back to your thesis.' },
        { category: 'Critical Thinking', count: 2, lastSeen: new Date(), exampleTip: 'Address at least one opposing viewpoint.' },
        { category: 'Grammar & Clarity', count: 1, lastSeen: new Date(), exampleTip: 'Watch sentence length and transitions.' },
      ],
      competencyScores: {
        argumentation: 74,
        structure: 78,
        grammar: 84,
        criticalThinking: 71,
      },
      aiSummaryReport: 'Submit an essay to generate personalized error pattern analytics.',
    };
  }

  async getDashboardOverview(user: AuthUser) {
    if (user.role === 'student') {
      const sessions = await this.sessionModel
        .find({ studentId: new Types.ObjectId(user.userId), deletedAt: null })
        .populate('assignmentId', 'title subject language targetWordCount dueDate')
        .sort({ updatedAt: -1 })
        .exec();

      const assignments = user.classroomId
        ? await this.assignmentModel
            .find({ classroomId: new Types.ObjectId(user.classroomId), deletedAt: null })
            .sort({ dueDate: 1 })
            .exec()
        : [];

      const profile = await this.getProfile(user.userId);
      const completed = sessions.filter((s) => s.status === 'submitted').length;
      const active = sessions.filter((s) => s.status === 'draft').length;
      const scores = profile?.competencyScores || { argumentation: 75, structure: 75, grammar: 75, criticalThinking: 75 };
      const avgScore = Math.round(
        (scores.argumentation + scores.structure + scores.grammar + scores.criticalThinking) / 4,
      );

      return {
        role: 'student',
        stats: [
          { label: 'Active Essays', value: active || assignments.length, icon: 'file-text' },
          { label: 'Completed', value: completed, icon: 'check-circle' },
          { label: 'Writing Score', value: `${avgScore}%`, icon: 'award' },
        ],
        recentAssignments: assignments.slice(0, 4).map((a) => {
          const matching = sessions.find((s) => (s.assignmentId as any)?._id?.toString() === a._id.toString());
          return {
            id: a._id.toString(),
            title: a.title,
            subject: a.subject,
            language: a.language,
            targetWordCount: a.targetWordCount,
            currentWordCount: matching?.wordCount || 0,
            dueDate: a.dueDate,
            sessionId: matching?._id.toString() || null,
            status: matching?.status || 'not_started',
          };
        }),
        dailyProgress: (profile?.recurringErrors || []).slice(0, 5),
        recentSessions: sessions.slice(0, 5).map((s) => ({
          id: s._id.toString(),
          assignmentTitle: (s.assignmentId as any)?.title || 'Untitled Essay',
          subject: (s.assignmentId as any)?.subject || 'Writing',
          wordCount: s.wordCount,
          strokeCount: s.rawInkData?.length || 0,
          status: s.status,
          updatedAt: (s as any).updatedAt,
        })),
        upcomingDeadlines: assignments
          .filter((a) => a.dueDate)
          .slice(0, 5)
          .map((a) => ({
            id: a._id.toString(),
            title: a.title,
            dueDate: a.dueDate,
            subject: a.subject,
          })),
        competencyScores: scores,
        aiSummaryReport: profile?.aiSummaryReport || '',
      };
    }

    // Teacher or Admin view
    const clsFilter: any = { deletedAt: null };
    const asgFilter: any = { deletedAt: null };
    if (user.role === 'teacher') {
      clsFilter.teacherId = new Types.ObjectId(user.userId);
      asgFilter.teacherId = new Types.ObjectId(user.userId);
    }

    const [classrooms, assignments] = await Promise.all([
      this.classroomModel.find(clsFilter).exec(),
      this.assignmentModel.find(asgFilter).sort({ dueDate: 1 }).exec(),
    ]);
    const totalStudents = classrooms.reduce((sum, c) => sum + (c.studentIds?.length || 0), 0);
    const asgIds = assignments.map((a) => a._id);
    const sessions = await this.sessionModel
      .find({ assignmentId: { $in: asgIds }, deletedAt: null })
      .populate('assignmentId', 'title subject language targetWordCount dueDate')
      .populate('studentId', 'pseudonymId name')
      .sort({ updatedAt: -1 })
      .exec();

    const submittedCount = sessions.filter((s) => s.status === 'submitted').length;
    const avgProgress =
      sessions.length > 0
        ? Math.round(
            sessions.reduce((sum, s) => {
              const target = (s.assignmentId as any)?.targetWordCount || 300;
              return sum + Math.min(100, Math.round((s.wordCount / target) * 100));
            }, 0) / sessions.length,
          )
        : 0;

    return {
      role: user.role,
      stats: [
        { label: 'Total Students', value: totalStudents, icon: 'users' },
        { label: 'Submitted Essays', value: submittedCount, icon: 'check-circle' },
        { label: 'Avg. Progress', value: `${avgProgress}%`, icon: 'trending-up' },
      ],
      recentAssignments: assignments.slice(0, 4).map((a) => {
        const aSessions = sessions.filter((s) => (s.assignmentId as any)?._id?.toString() === a._id.toString());
        const avgWords =
          aSessions.length > 0
            ? Math.round(aSessions.reduce((sum, s) => sum + s.wordCount, 0) / aSessions.length)
            : 0;
        return {
          id: a._id.toString(),
          title: a.title,
          subject: a.subject,
          language: a.language,
          targetWordCount: a.targetWordCount,
          currentWordCount: avgWords,
          dueDate: a.dueDate,
          submissions: aSessions.filter((s) => s.status === 'submitted').length,
          totalSessions: aSessions.length,
        };
      }),
      dailyProgress: [
        { category: 'Argument Structure', count: Math.max(1, sessions.length), exampleTip: 'Thesis clarity across drafts' },
        { category: 'Critical Thinking', count: Math.max(1, Math.ceil(sessions.length * 0.7)), exampleTip: 'Counter-argument depth' },
        { category: 'Grammar & Clarity', count: Math.max(1, Math.ceil(sessions.length * 0.5)), exampleTip: 'Concise sentence flow' },
      ],
      recentSessions: sessions.slice(0, 6).map((s) => ({
        id: s._id.toString(),
        assignmentTitle: (s.assignmentId as any)?.title || 'Untitled Essay',
        studentLabel: (s.studentId as any)?.pseudonymId || (s.studentId as any)?.name || 'Student',
        subject: (s.assignmentId as any)?.subject || 'Writing',
        wordCount: s.wordCount,
        strokeCount: s.rawInkData?.length || 0,
        status: s.status,
        updatedAt: (s as any).updatedAt,
      })),
      upcomingDeadlines: assignments
        .filter((a) => a.dueDate)
        .slice(0, 5)
        .map((a) => ({
          id: a._id.toString(),
          title: a.title,
          dueDate: a.dueDate,
          subject: a.subject,
        })),
      competencyScores: {
        argumentation: 76,
        structure: 81,
        grammar: 84,
        criticalThinking: 73,
      },
      aiSummaryReport:
        sessions.length === 0
          ? 'Create a classroom and assignment to start tracking live student writing progress.'
          : `${submittedCount} of ${sessions.length} active writing sessions submitted. Click any session to inspect its timeline replay.`,
    };
  }

  async getPublicStats() {
    const [totalStudents, sessions, totalAiHints] = await Promise.all([
      this.userModel.countDocuments({ role: 'student', deletedAt: null }).exec(),
      this.sessionModel
        .find({ deletedAt: null })
        .select('status revisionHistory')
        .lean()
        .exec(),
      this.interactionModel.countDocuments({ deletedAt: null }).exec(),
    ]);

    const submittedEssays = sessions.filter((s: any) => s.status === 'submitted').length;
    const avgProgressPercent =
      sessions.length > 0 ? Math.round((submittedEssays / sessions.length) * 100) : 0;

    let totalRevisions = 0;
    let pausesDetected = 0;
    for (const s of sessions as any[]) {
      const history = Array.isArray(s.revisionHistory) ? s.revisionHistory : [];
      totalRevisions += history.length;
      pausesDetected += history.filter(
        (h: any) => h.action === 'pause' || (typeof h.pauseDurationMs === 'number' && h.pauseDurationMs >= 3000),
      ).length;
    }

    return {
      totalStudents,
      submittedEssays,
      avgProgressPercent,
      totalRevisions,
      pausesDetected,
      totalAiHints,
    };
  }
}
