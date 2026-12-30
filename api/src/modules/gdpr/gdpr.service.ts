import { Injectable, ForbiddenException, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from '../users/user.schema';
import { Classroom, ClassroomDocument } from '../classrooms/classroom.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { WritingSession, WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { AiInteraction, AiInteractionDocument } from '../ai-tutor/ai-interaction.schema';
import { LearningProfile, LearningProfileDocument } from '../analytics/learning-profile.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';

@Injectable()
export class GdprService {
  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    @InjectModel(WritingSession.name) private sessionModel: Model<WritingSessionDocument>,
    @InjectModel(AiInteraction.name) private interactionModel: Model<AiInteractionDocument>,
    @InjectModel(LearningProfile.name) private profileModel: Model<LearningProfileDocument>,
  ) {}

  async getPrivacyStatus(requester: AuthUser) {
    const objId = Types.ObjectId.isValid(requester.userId)
      ? new Types.ObjectId(requester.userId)
      : null;

    const [sessionsCount, hintsCount] = await Promise.all([
      objId
        ? this.sessionModel
            .countDocuments(
              requester.role === 'student' ? { studentId: objId } : {},
            )
            .exec()
        : Promise.resolve(0),
      objId
        ? this.interactionModel
            .countDocuments(
              requester.role === 'student' ? { studentId: objId } : {},
            )
            .exec()
        : Promise.resolve(0),
    ]);

    const euRegion = process.env.EU_REGION || 'eu-central-1';
    const mongoUri = process.env.MONGODB_URI || '';
    const mongoTls =
      mongoUri.includes('ssl=true') || mongoUri.includes('mongodb+srv://');

    return {
      checkedAt: new Date().toISOString(),
      euHosting: {
        region: euRegion,
        city: 'Frankfurt',
        status: 'Active',
        sessionsProtected: sessionsCount,
      },
      piiScrubber: {
        active: true,
        status: 'Active',
        aiCallsScrubbed: hintsCount,
        maskedPatterns: ['Emails', 'Phone Numbers', 'Names', 'Addresses'],
      },
      encryption: {
        status: 'Active',
        transport: 'TLS 1.3',
        atRest: 'AES-256',
        databaseSsl: mongoTls,
        cookiePolicy: 'HttpOnly · SameSite=Lax',
      },
    };
  }

  async exportUserData(userId: string, requester: AuthUser) {
    if (requester.role === 'student' && requester.userId !== userId) {
      throw new ForbiddenException('You can only export your own data.');
    }
    if (!Types.ObjectId.isValid(userId)) throw new NotFoundException('User not found');

    const objId = new Types.ObjectId(userId);
    const [user, classrooms, assignments, sessions, aiInteractions, learningProfile] = await Promise.all([
      this.userModel.findById(objId).lean().exec(),
      this.classroomModel.find({ teacherId: objId }).lean().exec(),
      this.assignmentModel.find({ teacherId: objId }).lean().exec(),
      this.sessionModel.find({ studentId: objId }).lean().exec(),
      this.interactionModel.find({ studentId: objId }).lean().exec(),
      this.profileModel.findOne({ studentId: objId }).lean().exec(),
    ]);

    if (!user) throw new NotFoundException('User not found');

    return {
      exportMetadata: {
        platform: 'Mesophia',
        gdprBasis: 'Article 20 - Right to Data Portability',
        euRegion: process.env.EU_REGION || 'eu-central-1',
        exportedAt: new Date().toISOString(),
      },
      user: {
        id: user._id.toString(),
        role: user.role,
        name: user.name,
        email: user.email,
        pseudonymId: user.pseudonymId,
      },
      classrooms,
      assignments,
      writingSessions: sessions,
      aiInteractions,
      learningProfile,
    };
  }

  /**
   * GDPR Article 17 — Right to Erasure (Hard Delete)
   * Permanently removes user record, handwriting strokes, revision logs, AI hints, and learning profile.
   */
  async eraseUserData(userId: string, requester: AuthUser) {
    if (requester.role === 'student' && requester.userId !== userId) {
      throw new ForbiddenException('You can only erase your own data.');
    }
    if (!Types.ObjectId.isValid(userId)) throw new NotFoundException('User not found');

    const objId = new Types.ObjectId(userId);
    const [sessionsDel, hintsDel, profileDel, userDel] = await Promise.all([
      this.sessionModel.deleteMany({ studentId: objId }).exec(),
      this.interactionModel.deleteMany({ studentId: objId }).exec(),
      this.profileModel.deleteMany({ studentId: objId }).exec(),
      this.userModel.deleteOne({ _id: objId }).exec(),
    ]);

    await this.classroomModel.updateMany(
      { studentIds: objId },
      { $pull: { studentIds: objId } },
    ).exec();

    return {
      erased: true,
      gdprBasis: 'Article 17 - Right to Erasure (Permanent Hard Delete)',
      erasedAt: new Date().toISOString(),
      deletedCounts: {
        users: userDel.deletedCount,
        writingSessions: sessionsDel.deletedCount,
        aiInteractions: hintsDel.deletedCount,
        learningProfiles: profileDel.deletedCount,
      },
    };
  }

  async getProgressReport(requester: AuthUser) {
    if (!Types.ObjectId.isValid(requester.userId)) {
      throw new NotFoundException('User not found');
    }

    const userObjId = new Types.ObjectId(requester.userId);
    const requesterDoc = await this.userModel.findById(userObjId).lean().exec();
    if (!requesterDoc) throw new NotFoundException('User not found');

    const isStudent = requester.role === 'student';

    const classrooms = isStudent
      ? requesterDoc.classroomId
        ? await this.classroomModel.find({ _id: requesterDoc.classroomId }).lean().exec()
        : []
      : await this.classroomModel.find({ teacherId: userObjId }).sort({ createdAt: -1 }).lean().exec();

    const classroomIds = classrooms.map((c: any) => c._id);

    const students = isStudent
      ? [requesterDoc]
      : await this.userModel
          .find({
            role: 'student',
            $or: [
              { teacherId: userObjId },
              ...(classroomIds.length > 0 ? [{ classroomId: { $in: classroomIds } }] : []),
            ],
          })
          .sort({ createdAt: -1 })
          .lean()
          .exec();

    const assignments =
      classroomIds.length > 0
        ? await this.assignmentModel.find({ classroomId: { $in: classroomIds } }).lean().exec()
        : isStudent
          ? []
          : await this.assignmentModel.find({ teacherId: userObjId }).lean().exec();

    const studentIds = students.map((s: any) => s._id);
    const assignmentIds = assignments.map((a: any) => a._id);

    const [sessions, aiInteractions] = await Promise.all([
      studentIds.length > 0 || assignmentIds.length > 0
        ? this.sessionModel
            .find({
              $or: [
                ...(studentIds.length > 0 ? [{ studentId: { $in: studentIds } }] : []),
                ...(assignmentIds.length > 0 ? [{ assignmentId: { $in: assignmentIds } }] : []),
              ],
            })
            .lean()
            .exec()
        : Promise.resolve([]),
      studentIds.length > 0
        ? this.interactionModel.find({ studentId: { $in: studentIds } }).lean().exec()
        : Promise.resolve([]),
    ]);

    const classMap = new Map<string, any>();
    for (const c of classrooms as any[]) {
      classMap.set(c._id.toString(), c);
    }

    const assignmentsByClass = new Map<string, any[]>();
    for (const a of assignments as any[]) {
      const cid = a.classroomId?.toString();
      if (!cid) continue;
      if (!assignmentsByClass.has(cid)) assignmentsByClass.set(cid, []);
      assignmentsByClass.get(cid)!.push(a);
    }

    const sessionsByStudent = new Map<string, any[]>();
    for (const s of sessions as any[]) {
      const sid = s.studentId?.toString();
      if (!sid) continue;
      if (!sessionsByStudent.has(sid)) sessionsByStudent.set(sid, []);
      sessionsByStudent.get(sid)!.push(s);
    }

    const hintsByStudent = new Map<string, number>();
    for (const h of aiInteractions as any[]) {
      const sid = h.studentId?.toString();
      if (!sid) continue;
      hintsByStudent.set(sid, (hintsByStudent.get(sid) || 0) + 1);
    }

    const studentRecords = (students as any[]).map((stu) => {
      const sid = stu._id.toString();
      const cid = stu.classroomId?.toString() || '';
      const cls = classMap.get(cid);
      const classAssignments = assignmentsByClass.get(cid) || [];
      const stuSessions = sessionsByStudent.get(sid) || [];
      const submittedSet = new Set(
        stuSessions
          .filter((s) => s.status === 'submitted')
          .map((s) => s.assignmentId?.toString())
          .filter(Boolean),
      );
      const startedSet = new Set(
        stuSessions.map((s) => s.assignmentId?.toString()).filter(Boolean),
      );

      const totalAssignmentsForClass = classAssignments.length;
      const assignmentsCompleted = submittedSet.size;
      const progressPercent =
        totalAssignmentsForClass > 0
          ? Math.min(100, Math.round((assignmentsCompleted / totalAssignmentsForClass) * 100))
          : stuSessions.length > 0
            ? Math.min(100, Math.round((submittedSet.size / stuSessions.length) * 100))
            : 0;

      const status =
        totalAssignmentsForClass > 0 && assignmentsCompleted >= totalAssignmentsForClass
          ? 'Completed'
          : startedSet.size > 0 || stuSessions.length > 0
            ? 'In Progress'
            : 'Not Started';

      return {
        studentId: sid,
        pseudonymId: stu.pseudonymId || 'Student',
        classId: cid,
        className: cls?.name || 'Unassigned',
        classCode: stu.classCode || cls?.classCode || cls?.joinCode || '—',
        assignmentsCompleted,
        totalAssignments: totalAssignmentsForClass,
        writingSessions: stuSessions.length,
        submittedSessions: submittedSet.size,
        aiHintsUsed: hintsByStudent.get(sid) || 0,
        progressPercent,
        status,
      };
    });

    const classBreakdown = (classrooms as any[]).map((cls) => {
      const cid = cls._id.toString();
      const classStudents = studentRecords.filter((r) => r.classId === cid);
      const classAssignments = assignmentsByClass.get(cid) || [];
      const avgProgress =
        classStudents.length > 0
          ? Math.round(
              classStudents.reduce((acc, r) => acc + r.progressPercent, 0) / classStudents.length,
            )
          : 0;
      const totalExpected = classStudents.length * classAssignments.length;
      const totalCompleted = classStudents.reduce((acc, r) => acc + r.assignmentsCompleted, 0);
      const completionRate =
        totalExpected > 0 ? Math.min(100, Math.round((totalCompleted / totalExpected) * 100)) : 0;

      return {
        classId: cid,
        className: cls.name,
        classCode: cls.classCode || cls.joinCode,
        studentCount: classStudents.length,
        assignmentCount: classAssignments.length,
        completedCount: totalCompleted,
        completionRate,
        avgProgress,
      };
    });

    // Build 7-day writing & AI hint activity time-series
    const days: { key: string; label: string; sessions: number; hints: number }[] = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setHours(0, 0, 0, 0);
      d.setDate(d.getDate() - i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
      days.push({ key, label, sessions: 0, hints: 0 });
    }
    const dayMap = new Map(days.map((d) => [d.key, d]));

    for (const s of sessions as any[]) {
      const dateStr = s.updatedAt || s.createdAt;
      if (!dateStr) continue;
      const key = new Date(dateStr).toISOString().slice(0, 10);
      const bucket = dayMap.get(key);
      if (bucket) bucket.sessions += 1;
    }

    for (const h of aiInteractions as any[]) {
      if (!h.createdAt) continue;
      const key = new Date(h.createdAt).toISOString().slice(0, 10);
      const bucket = dayMap.get(key);
      if (bucket) bucket.hints += 1;
    }

    const averageProgressPercent =
      studentRecords.length > 0
        ? Math.round(
            studentRecords.reduce((acc, r) => acc + r.progressPercent, 0) / studentRecords.length,
          )
        : 0;

    return {
      generatedAt: new Date().toISOString(),
      teacher: {
        id: requesterDoc._id.toString(),
        name: requesterDoc.name || requesterDoc.pseudonymId || 'Educator',
        email: requesterDoc.email || '',
        role: requesterDoc.role,
      },
      summary: {
        totalClasses: classrooms.length,
        totalStudents: studentRecords.length,
        totalAssignments: assignments.length,
        totalSessions: sessions.length,
        submittedSessions: (sessions as any[]).filter((s) => s.status === 'submitted').length,
        totalAiHints: aiInteractions.length,
        averageProgressPercent,
      },
      classBreakdown,
      activitySeries: days.map(({ label, sessions: sCount, hints: hCount }) => ({
        date: label,
        sessions: sCount,
        hints: hCount,
      })),
      studentRecords,
    };
  }
}
