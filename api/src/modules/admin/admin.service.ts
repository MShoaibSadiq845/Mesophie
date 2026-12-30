import {
  Injectable,
  NotFoundException,
  BadRequestException,
  ConflictException,
  OnModuleInit,
  Logger,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { User, UserDocument } from '../users/user.schema';
import { Classroom, ClassroomDocument } from '../classrooms/classroom.schema';
import { Assignment, AssignmentDocument } from '../assignments/assignment.schema';
import { WritingSession, WritingSessionDocument } from '../writing-sessions/writing-session.schema';
import { AiInteraction, AiInteractionDocument } from '../ai-tutor/ai-interaction.schema';

@Injectable()
export class AdminService implements OnModuleInit {
  private readonly logger = new Logger(AdminService.name);

  constructor(
    @InjectModel(User.name) private userModel: Model<UserDocument>,
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    @InjectModel(WritingSession.name) private sessionModel: Model<WritingSessionDocument>,
    @InjectModel(AiInteraction.name) private interactionModel: Model<AiInteractionDocument>,
  ) {}

  async onModuleInit() {
    const email = process.env.ADMIN_EMAIL?.trim().toLowerCase();
    const password = process.env.ADMIN_PASSWORD?.trim();
    const name = process.env.ADMIN_NAME?.trim() || 'Mesophia Administrator';

    if (!email || !password) return;

    try {
      const existing = await this.userModel.findOne({ email, deletedAt: null }).exec();
      if (!existing) {
        const passwordHash = await bcrypt.hash(password, 10);
        await this.userModel.create({
          role: 'admin',
          name,
          email,
          passwordHash,
          isRestricted: false,
        });
        this.logger.log(`Initial admin account bootstrapped: ${email}`);
      } else if (existing.role !== 'admin') {
        existing.role = 'admin';
        await existing.save();
        this.logger.log(`Promoted configured admin account: ${email}`);
      }
    } catch (err: any) {
      this.logger.warn(`Admin bootstrap skipped: ${err?.message || err}`);
    }
  }

  async getOverview(daysParam = 7) {
    const days = daysParam === 30 ? 30 : 7;
    const now = new Date();
    const startDate = new Date(now);
    startDate.setDate(startDate.getDate() - (days - 1));
    startDate.setHours(0, 0, 0, 0);

    const [
      totalTeachers,
      totalStudents,
      restrictedAccounts,
      totalClassrooms,
      totalAssignments,
      totalSessions,
      totalAiHints,
      usersInRange,
      sessionsInRange,
      hintsInRange,
      aiProvidersAgg,
      activeAssignments,
      dueSoonAssignments,
    ] = await Promise.all([
      this.userModel.countDocuments({ role: 'teacher', deletedAt: null }).exec(),
      this.userModel.countDocuments({ role: 'student', deletedAt: null }).exec(),
      this.userModel
        .countDocuments({ role: { $in: ['teacher', 'student'] }, isRestricted: true, deletedAt: null })
        .exec(),
      this.classroomModel.countDocuments({ deletedAt: null }).exec(),
      this.assignmentModel.countDocuments({ deletedAt: null }).exec(),
      this.sessionModel.countDocuments({ deletedAt: null }).exec(),
      this.interactionModel.countDocuments({ deletedAt: null }).exec(),
      this.userModel
        .find({ role: { $in: ['teacher', 'student'] }, deletedAt: null, createdAt: { $gte: startDate } })
        .select('createdAt')
        .lean()
        .exec(),
      this.sessionModel
        .find({ deletedAt: null, createdAt: { $gte: startDate } })
        .select('createdAt status')
        .lean()
        .exec(),
      this.interactionModel
        .find({ deletedAt: null, createdAt: { $gte: startDate } })
        .select('createdAt provider')
        .lean()
        .exec(),
      this.interactionModel
        .aggregate([
          { $match: { deletedAt: null } },
          { $group: { _id: '$provider', count: { $sum: 1 } } },
        ])
        .exec(),
      this.assignmentModel
        .countDocuments({ deletedAt: null, $or: [{ dueDate: null }, { dueDate: { $gt: now } }] })
        .exec(),
      this.assignmentModel
        .countDocuments({
          deletedAt: null,
          dueDate: { $gt: now, $lte: new Date(now.getTime() + 2 * 60 * 60 * 1000) },
        })
        .exec(),
    ]);

    // Build daily buckets
    const buckets = new Map<
      string,
      { date: string; newUsers: number; sessions: number; submissions: number; aiHints: number }
    >();
    for (let i = 0; i < days; i++) {
      const d = new Date(startDate);
      d.setDate(startDate.getDate() + i);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString('en-GB', { day: '2-digit', month: 'short' });
      buckets.set(key, { date: label, newUsers: 0, sessions: 0, submissions: 0, aiHints: 0 });
    }

    for (const u of usersInRange as any[]) {
      const k = new Date(u.createdAt).toISOString().slice(0, 10);
      const b = buckets.get(k);
      if (b) b.newUsers += 1;
    }
    for (const s of sessionsInRange as any[]) {
      const k = new Date(s.createdAt).toISOString().slice(0, 10);
      const b = buckets.get(k);
      if (b) {
        b.sessions += 1;
        if (s.status === 'submitted') b.submissions += 1;
      }
    }
    for (const h of hintsInRange as any[]) {
      const k = new Date(h.createdAt).toISOString().slice(0, 10);
      const b = buckets.get(k);
      if (b) b.aiHints += 1;
    }

    const totalManagedAccounts = totalTeachers + totalStudents;
    const activeAccounts = Math.max(0, totalManagedAccounts - restrictedAccounts);

    const openAiCount = aiProvidersAgg
      .filter((p) => String(p._id || '').toLowerCase().includes('openai'))
      .reduce((acc, p) => acc + p.count, 0);
    const localAiCount = aiProvidersAgg
      .filter((p) => !String(p._id || '').toLowerCase().includes('openai'))
      .reduce((acc, p) => acc + p.count, 0);

    const teachersList = await this.userModel
      .find({ role: 'teacher', deletedAt: null })
      .select('name email')
      .limit(8)
      .lean()
      .exec();
    const teacherStudentBars = await Promise.all(
      teachersList.map(async (t: any) => {
        const cls = await this.classroomModel
          .find({ teacherId: t._id, deletedAt: null })
          .select('_id')
          .lean()
          .exec();
        const clsIds = cls.map((c) => c._id);
        const sCount = await this.userModel
          .countDocuments({
            role: 'student',
            deletedAt: null,
            $or: [{ teacherId: t._id }, { classroomId: { $in: clsIds } }],
          })
          .exec();
        return {
          name: t.name || t.email?.split('@')[0] || 'Teacher',
          students: sCount,
          classes: cls.length,
        };
      }),
    );

    return {
      kpis: {
        totalTeachers,
        totalStudents,
        totalClassrooms,
        totalAssignments,
        totalSessions,
        totalAiHints,
        restrictedAccounts,
      },
      timeSeries: Array.from(buckets.values()),
      accountStatusBreakdown: [
        { name: 'Active', value: activeAccounts, color: '#0F3D2E' },
        { name: 'Restricted', value: restrictedAccounts, color: '#B91C1C' },
      ],
      aiProviderBreakdown: [
        { name: 'OpenAI (Live)', value: openAiCount, color: '#0F3D2E' },
        { name: 'Local Socratic', value: localAiCount, color: '#C89D3C' },
      ],
      entityActivity: [
        { name: 'Teachers', count: totalTeachers },
        { name: 'Students', count: totalStudents },
        { name: 'Classrooms', count: totalClassrooms },
        { name: 'Assignments', count: totalAssignments },
      ],
      teacherStudentBars,
      assignmentUrgency: {
        active: activeAssignments,
        dueSoon: dueSoonAssignments,
      },
      updatedAt: new Date().toISOString(),
    };
  }

  private buildMeta(total: number, page: number, limit: number) {
    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      total,
      page,
      limit,
      totalPages,
      hasNextPage: page < totalPages,
      hasPrevPage: page > 1,
    };
  }

  async getTeachers(
    search = '',
    status: 'all' | 'active' | 'restricted' = 'all',
    page = 1,
    limit = 10,
  ) {
    const filter: any = { role: 'teacher', deletedAt: null };
    if (status === 'active') filter.isRestricted = { $ne: true };
    if (status === 'restricted') filter.isRestricted = true;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const total = await this.userModel.countDocuments(filter).exec();
    const teachers = await this.userModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();
    const teacherIds = teachers.map((t) => t._id);

    const [classCounts, assignmentCounts] = await Promise.all([
      this.classroomModel
        .aggregate([
          { $match: { teacherId: { $in: teacherIds }, deletedAt: null } },
          { $group: { _id: '$teacherId', count: { $sum: 1 } } },
        ])
        .exec(),
      this.assignmentModel
        .aggregate([
          { $match: { teacherId: { $in: teacherIds }, deletedAt: null } },
          { $group: { _id: '$teacherId', count: { $sum: 1 } } },
        ])
        .exec(),
    ]);

    const clsMap = new Map(classCounts.map((c) => [c._id.toString(), c.count]));
    const asgMap = new Map(assignmentCounts.map((a) => [a._id.toString(), a.count]));

    return {
      data: teachers.map((t: any) => ({
        id: t._id.toString(),
        name: t.name || 'Unnamed Teacher',
        email: t.email || '',
        avatarUrl: t.avatarUrl || '',
        isRestricted: !!t.isRestricted,
        restrictionReason: t.restrictionReason || null,
        restrictedAt: t.restrictedAt || null,
        classroomCount: clsMap.get(t._id.toString()) || 0,
        assignmentCount: asgMap.get(t._id.toString()) || 0,
        createdAt: t.createdAt,
      })),
      meta: this.buildMeta(total, page, limit),
    };
  }

  async createTeacher(dto: { fullName: string; email: string; password: string }) {
    const email = dto.email.trim().toLowerCase();
    const existing = await this.userModel.findOne({ email, deletedAt: null }).exec();
    if (existing) {
      throw new ConflictException('A teacher with this email already exists.');
    }
    const passwordHash = await bcrypt.hash(dto.password, 10);
    const created = await this.userModel.create({
      role: 'teacher',
      name: dto.fullName.trim(),
      email,
      passwordHash,
      isRestricted: false,
    });
    return {
      id: created._id.toString(),
      name: created.name,
      email: created.email,
      role: created.role,
      isRestricted: false,
      classroomCount: 0,
      assignmentCount: 0,
      createdAt: (created as any).createdAt,
    };
  }

  async getTeachersSummary(
    search = '',
    status: 'all' | 'active' | 'restricted' = 'all',
    page = 1,
    limit = 10,
  ) {
    const filter: any = { role: 'teacher', deletedAt: null };
    if (status === 'active') filter.isRestricted = { $ne: true };
    if (status === 'restricted') filter.isRestricted = true;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }];
    }

    const total = await this.userModel.countDocuments(filter).exec();
    const teachers = await this.userModel
      .find(filter)
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    const data = await Promise.all(
      teachers.map(async (t: any) => {
        const classes = await this.classroomModel
          .find({ teacherId: t._id, deletedAt: null })
          .sort({ createdAt: -1 })
          .lean()
          .exec();
        const classIds = classes.map((c) => c._id);

        const students = await this.userModel
          .find({
            role: 'student',
            deletedAt: null,
            $or: [{ teacherId: t._id }, { classroomId: { $in: classIds } }],
          })
          .populate('classroomId', 'name joinCode classCode')
          .sort({ joinedAt: -1, createdAt: -1 })
          .lean()
          .exec();

        const assignmentCount = await this.assignmentModel
          .countDocuments({ teacherId: t._id, deletedAt: null })
          .exec();

        const classBreakdown = classes.map((c: any) => {
          const code = c.classCode || c.joinCode;
          const count = students.filter(
            (s: any) =>
              s.classroomId?._id?.toString() === c._id.toString() ||
              s.classCode === code,
          ).length;
          return {
            id: c._id.toString(),
            name: c.name,
            classCode: code,
            isActive: c.isActive !== false,
            studentCount: count,
          };
        });

        return {
          id: t._id.toString(),
          name: t.name || 'Unnamed Teacher',
          email: t.email || '',
          isRestricted: !!t.isRestricted,
          restrictionReason: t.restrictionReason || null,
          classCount: classes.length,
          classroomCount: classes.length,
          assignmentCount,
          studentCount: students.length,
          classBreakdown,
          students: students.map((s: any) => ({
            id: s._id.toString(),
            pseudonymId: s.pseudonymId || s.name || 'Student',
            classCode: s.classCode || s.classroomId?.joinCode || '—',
            className: s.classroomId?.name || 'Class',
            status: s.isRestricted ? 'inactive' : s.status || 'active',
            joinedAt: s.joinedAt || s.createdAt,
          })),
          createdAt: t.createdAt,
        };
      }),
    );

    return {
      data,
      meta: this.buildMeta(total, page, limit),
    };
  }

  async getStudents(
    search = '',
    status: 'all' | 'active' | 'restricted' = 'all',
    page = 1,
    limit = 10,
  ) {
    const filter: any = { role: 'student', deletedAt: null };
    if (status === 'active') filter.isRestricted = { $ne: true };
    if (status === 'restricted') filter.isRestricted = true;
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ pseudonymId: regex }, { name: regex }];
    }

    const total = await this.userModel.countDocuments(filter).exec();
    const students = await this.userModel
      .find(filter)
      .populate('classroomId', 'name joinCode gradeLevel')
      .populate('teacherId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    const studentIds = students.map((s) => s._id);
    const sessionStats = await this.sessionModel
      .aggregate([
        { $match: { studentId: { $in: studentIds }, deletedAt: null } },
        {
          $group: {
            _id: '$studentId',
            sessionsCount: { $sum: 1 },
            totalWords: { $sum: '$wordCount' },
          },
        },
      ])
      .exec();

    const statsMap = new Map(
      sessionStats.map((s) => [s._id.toString(), { sessionsCount: s.sessionsCount, totalWords: s.totalWords }]),
    );

    return {
      data: students.map((s: any) => {
        const st = statsMap.get(s._id.toString()) || { sessionsCount: 0, totalWords: 0 };
        return {
          id: s._id.toString(),
          pseudonymId: s.pseudonymId || s.name || 'Student',
          classCode: s.classCode || s.classroomId?.joinCode || '—',
          className: s.classroomId?.name || 'Unassigned',
          teacherName: s.teacherId?.name || '—',
          teacherEmail: s.teacherId?.email || '',
          isRestricted: !!s.isRestricted,
          restrictionReason: s.restrictionReason || null,
          restrictedAt: s.restrictedAt || null,
          sessionsCount: st.sessionsCount,
          totalWords: st.totalWords,
          createdAt: s.createdAt,
        };
      }),
      meta: this.buildMeta(total, page, limit),
    };
  }

  async getClassrooms(search = '', page = 1, limit = 10) {
    const filter: any = { deletedAt: null };
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { joinCode: regex }, { gradeLevel: regex }];
    }

    const total = await this.classroomModel.countDocuments(filter).exec();
    const classrooms = await this.classroomModel
      .find(filter)
      .populate('teacherId', 'name email')
      .sort({ createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    return {
      data: classrooms.map((c: any) => ({
        id: c._id.toString(),
        name: c.name,
        gradeLevel: c.gradeLevel,
        joinCode: c.joinCode,
        studentCount: c.studentIds?.length || 0,
        teacherName: c.teacherId?.name || c.teacherId?.email || 'Teacher',
        createdAt: c.createdAt,
      })),
      meta: this.buildMeta(total, page, limit),
    };
  }

  async getRestrictions(search = '', page = 1, limit = 10) {
    const filter: any = { isRestricted: true, deletedAt: null };
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { pseudonymId: regex }, { restrictionReason: regex }];
    }

    const total = await this.userModel.countDocuments(filter).exec();
    const restrictedUsers = await this.userModel
      .find(filter)
      .sort({ restrictedAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    return {
      data: restrictedUsers.map((u: any) => ({
        id: u._id.toString(),
        role: u.role,
        label: u.email || u.pseudonymId || u.name || 'User',
        name: u.name || u.pseudonymId || '—',
        reason: u.restrictionReason || 'No reason specified',
        restrictedAt: u.restrictedAt || u.updatedAt,
      })),
      meta: this.buildMeta(total, page, limit),
    };
  }

  async updateUserRestriction(
    targetUserId: string,
    adminUserId: string,
    body: { isRestricted: boolean; reason?: string },
  ) {
    if (!Types.ObjectId.isValid(targetUserId)) {
      throw new NotFoundException('User not found');
    }
    if (targetUserId === adminUserId) {
      throw new BadRequestException('Administrators cannot restrict their own account.');
    }

    const target = await this.userModel.findOne({ _id: targetUserId, deletedAt: null }).exec();
    if (!target) throw new NotFoundException('User not found');
    if (target.role === 'admin') {
      throw new BadRequestException('Cannot restrict another administrator account.');
    }

    target.isRestricted = !!body.isRestricted;
    target.restrictionReason = target.isRestricted ? body.reason?.trim() || null : null;
    target.restrictedAt = target.isRestricted ? new Date() : null;
    await target.save();

    return {
      id: target._id.toString(),
      role: target.role,
      label: target.email || target.pseudonymId || target.name,
      isRestricted: target.isRestricted,
      restrictionReason: target.restrictionReason,
      restrictedAt: target.restrictedAt,
    };
  }

  async getPlatformData(search = '') {
    const regex = search.trim()
      ? new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i')
      : null;

    const [classrooms, assignments, sessions, hints, restrictedUsers] = await Promise.all([
      this.classroomModel
        .find(regex ? { deletedAt: null, $or: [{ name: regex }, { joinCode: regex }] } : { deletedAt: null })
        .populate('teacherId', 'name email')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()
        .exec(),
      this.assignmentModel
        .find(regex ? { deletedAt: null, $or: [{ title: regex }, { subject: regex }] } : { deletedAt: null })
        .populate('classroomId', 'name joinCode')
        .populate('teacherId', 'name email')
        .sort({ createdAt: -1 })
        .limit(50)
        .lean()
        .exec(),
      this.sessionModel
        .find({ deletedAt: null })
        .populate('assignmentId', 'title')
        .populate('studentId', 'pseudonymId name')
        .sort({ updatedAt: -1 })
        .limit(30)
        .lean()
        .exec(),
      this.interactionModel
        .find({ deletedAt: null })
        .populate('studentId', 'pseudonymId name')
        .sort({ createdAt: -1 })
        .limit(30)
        .lean()
        .exec(),
      this.userModel
        .find({ isRestricted: true, deletedAt: null })
        .sort({ restrictedAt: -1 })
        .lean()
        .exec(),
    ]);

    return {
      classrooms: classrooms.map((c: any) => ({
        id: c._id.toString(),
        name: c.name,
        gradeLevel: c.gradeLevel,
        joinCode: c.joinCode,
        studentCount: c.studentIds?.length || 0,
        teacherName: c.teacherId?.name || c.teacherId?.email || 'Teacher',
        createdAt: c.createdAt,
      })),
      assignments: assignments.map((a: any) => ({
        id: a._id.toString(),
        title: a.title,
        subject: a.subject,
        language: a.language,
        targetWordCount: a.targetWordCount,
        dueDate: a.dueDate,
        className: a.classroomId?.name || '—',
        joinCode: a.classroomId?.joinCode || '—',
        teacherName: a.teacherId?.name || a.teacherId?.email || 'Teacher',
        createdAt: a.createdAt,
      })),
      recentSessions: sessions.map((s: any) => ({
        id: s._id.toString(),
        assignmentTitle: s.assignmentId?.title || 'Essay Draft',
        studentLabel: s.studentId?.pseudonymId || s.studentId?.name || 'Student',
        wordCount: s.wordCount || 0,
        status: s.status,
        updatedAt: s.updatedAt,
      })),
      recentHints: hints.map((h: any) => ({
        id: h._id.toString(),
        studentLabel: h.studentId?.pseudonymId || h.studentId?.name || 'Student',
        focusArea: h.aiHintResponse?.focusArea || 'Socratic Hint',
        provider: h.provider,
        piiRedactionsCount: h.piiRedactionsCount || 0,
        createdAt: h.createdAt,
      })),
      restrictionsLog: restrictedUsers.map((u: any) => ({
        id: u._id.toString(),
        role: u.role,
        label: u.email || u.pseudonymId || u.name || 'User',
        name: u.name || u.pseudonymId || '—',
        reason: u.restrictionReason || 'No reason specified',
        restrictedAt: u.restrictedAt || u.updatedAt,
      })),
    };
  }

  async updateTeacherPassword(id: string, password: string) {
    if (!Types.ObjectId.isValid(id)) {
      throw new NotFoundException('Teacher not found');
    }
    const cleanPassword = password?.trim() || '';
    if (cleanPassword.length < 6) {
      throw new BadRequestException('Password must be at least 6 characters.');
    }

    const teacher = await this.userModel
      .findOne({ _id: new Types.ObjectId(id), role: 'teacher', deletedAt: null })
      .exec();

    if (!teacher) {
      throw new NotFoundException('Teacher not found');
    }

    teacher.passwordHash = await bcrypt.hash(cleanPassword, 10);
    await teacher.save();

    return {
      id: teacher._id.toString(),
      name: teacher.name,
      email: teacher.email,
      updated: true,
    };
  }
}
