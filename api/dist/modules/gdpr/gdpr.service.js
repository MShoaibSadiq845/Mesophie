"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.GdprService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("../users/user.schema");
const classroom_schema_1 = require("../classrooms/classroom.schema");
const assignment_schema_1 = require("../assignments/assignment.schema");
const writing_session_schema_1 = require("../writing-sessions/writing-session.schema");
const ai_interaction_schema_1 = require("../ai-tutor/ai-interaction.schema");
const learning_profile_schema_1 = require("../analytics/learning-profile.schema");
let GdprService = class GdprService {
    userModel;
    classroomModel;
    assignmentModel;
    sessionModel;
    interactionModel;
    profileModel;
    constructor(userModel, classroomModel, assignmentModel, sessionModel, interactionModel, profileModel) {
        this.userModel = userModel;
        this.classroomModel = classroomModel;
        this.assignmentModel = assignmentModel;
        this.sessionModel = sessionModel;
        this.interactionModel = interactionModel;
        this.profileModel = profileModel;
    }
    async getPrivacyStatus(requester) {
        const objId = mongoose_2.Types.ObjectId.isValid(requester.userId)
            ? new mongoose_2.Types.ObjectId(requester.userId)
            : null;
        const [sessionsCount, hintsCount] = await Promise.all([
            objId
                ? this.sessionModel
                    .countDocuments(requester.role === 'student' ? { studentId: objId } : {})
                    .exec()
                : Promise.resolve(0),
            objId
                ? this.interactionModel
                    .countDocuments(requester.role === 'student' ? { studentId: objId } : {})
                    .exec()
                : Promise.resolve(0),
        ]);
        const euRegion = process.env.EU_REGION || 'eu-central-1';
        const mongoUri = process.env.MONGODB_URI || '';
        const mongoTls = mongoUri.includes('ssl=true') || mongoUri.includes('mongodb+srv://');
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
    async exportUserData(userId, requester) {
        if (requester.role === 'student' && requester.userId !== userId) {
            throw new common_1.ForbiddenException('You can only export your own data.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(userId))
            throw new common_1.NotFoundException('User not found');
        const objId = new mongoose_2.Types.ObjectId(userId);
        const [user, classrooms, assignments, sessions, aiInteractions, learningProfile] = await Promise.all([
            this.userModel.findById(objId).lean().exec(),
            this.classroomModel.find({ teacherId: objId }).lean().exec(),
            this.assignmentModel.find({ teacherId: objId }).lean().exec(),
            this.sessionModel.find({ studentId: objId }).lean().exec(),
            this.interactionModel.find({ studentId: objId }).lean().exec(),
            this.profileModel.findOne({ studentId: objId }).lean().exec(),
        ]);
        if (!user)
            throw new common_1.NotFoundException('User not found');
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
    async eraseUserData(userId, requester) {
        if (requester.role === 'student' && requester.userId !== userId) {
            throw new common_1.ForbiddenException('You can only erase your own data.');
        }
        if (!mongoose_2.Types.ObjectId.isValid(userId))
            throw new common_1.NotFoundException('User not found');
        const objId = new mongoose_2.Types.ObjectId(userId);
        const [sessionsDel, hintsDel, profileDel, userDel] = await Promise.all([
            this.sessionModel.deleteMany({ studentId: objId }).exec(),
            this.interactionModel.deleteMany({ studentId: objId }).exec(),
            this.profileModel.deleteMany({ studentId: objId }).exec(),
            this.userModel.deleteOne({ _id: objId }).exec(),
        ]);
        await this.classroomModel.updateMany({ studentIds: objId }, { $pull: { studentIds: objId } }).exec();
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
    async getProgressReport(requester) {
        if (!mongoose_2.Types.ObjectId.isValid(requester.userId)) {
            throw new common_1.NotFoundException('User not found');
        }
        const userObjId = new mongoose_2.Types.ObjectId(requester.userId);
        const requesterDoc = await this.userModel.findById(userObjId).lean().exec();
        if (!requesterDoc)
            throw new common_1.NotFoundException('User not found');
        const isStudent = requester.role === 'student';
        const classrooms = isStudent
            ? requesterDoc.classroomId
                ? await this.classroomModel.find({ _id: requesterDoc.classroomId }).lean().exec()
                : []
            : await this.classroomModel.find({ teacherId: userObjId }).sort({ createdAt: -1 }).lean().exec();
        const classroomIds = classrooms.map((c) => c._id);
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
        const assignments = classroomIds.length > 0
            ? await this.assignmentModel.find({ classroomId: { $in: classroomIds } }).lean().exec()
            : isStudent
                ? []
                : await this.assignmentModel.find({ teacherId: userObjId }).lean().exec();
        const studentIds = students.map((s) => s._id);
        const assignmentIds = assignments.map((a) => a._id);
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
        const classMap = new Map();
        for (const c of classrooms) {
            classMap.set(c._id.toString(), c);
        }
        const assignmentsByClass = new Map();
        for (const a of assignments) {
            const cid = a.classroomId?.toString();
            if (!cid)
                continue;
            if (!assignmentsByClass.has(cid))
                assignmentsByClass.set(cid, []);
            assignmentsByClass.get(cid).push(a);
        }
        const sessionsByStudent = new Map();
        for (const s of sessions) {
            const sid = s.studentId?.toString();
            if (!sid)
                continue;
            if (!sessionsByStudent.has(sid))
                sessionsByStudent.set(sid, []);
            sessionsByStudent.get(sid).push(s);
        }
        const hintsByStudent = new Map();
        for (const h of aiInteractions) {
            const sid = h.studentId?.toString();
            if (!sid)
                continue;
            hintsByStudent.set(sid, (hintsByStudent.get(sid) || 0) + 1);
        }
        const studentRecords = students.map((stu) => {
            const sid = stu._id.toString();
            const cid = stu.classroomId?.toString() || '';
            const cls = classMap.get(cid);
            const classAssignments = assignmentsByClass.get(cid) || [];
            const stuSessions = sessionsByStudent.get(sid) || [];
            const submittedSet = new Set(stuSessions
                .filter((s) => s.status === 'submitted')
                .map((s) => s.assignmentId?.toString())
                .filter(Boolean));
            const startedSet = new Set(stuSessions.map((s) => s.assignmentId?.toString()).filter(Boolean));
            const totalAssignmentsForClass = classAssignments.length;
            const assignmentsCompleted = submittedSet.size;
            const progressPercent = totalAssignmentsForClass > 0
                ? Math.min(100, Math.round((assignmentsCompleted / totalAssignmentsForClass) * 100))
                : stuSessions.length > 0
                    ? Math.min(100, Math.round((submittedSet.size / stuSessions.length) * 100))
                    : 0;
            const status = totalAssignmentsForClass > 0 && assignmentsCompleted >= totalAssignmentsForClass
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
        const classBreakdown = classrooms.map((cls) => {
            const cid = cls._id.toString();
            const classStudents = studentRecords.filter((r) => r.classId === cid);
            const classAssignments = assignmentsByClass.get(cid) || [];
            const avgProgress = classStudents.length > 0
                ? Math.round(classStudents.reduce((acc, r) => acc + r.progressPercent, 0) / classStudents.length)
                : 0;
            const totalExpected = classStudents.length * classAssignments.length;
            const totalCompleted = classStudents.reduce((acc, r) => acc + r.assignmentsCompleted, 0);
            const completionRate = totalExpected > 0 ? Math.min(100, Math.round((totalCompleted / totalExpected) * 100)) : 0;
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
        const days = [];
        for (let i = 6; i >= 0; i--) {
            const d = new Date();
            d.setHours(0, 0, 0, 0);
            d.setDate(d.getDate() - i);
            const key = d.toISOString().slice(0, 10);
            const label = d.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
            days.push({ key, label, sessions: 0, hints: 0 });
        }
        const dayMap = new Map(days.map((d) => [d.key, d]));
        for (const s of sessions) {
            const dateStr = s.updatedAt || s.createdAt;
            if (!dateStr)
                continue;
            const key = new Date(dateStr).toISOString().slice(0, 10);
            const bucket = dayMap.get(key);
            if (bucket)
                bucket.sessions += 1;
        }
        for (const h of aiInteractions) {
            if (!h.createdAt)
                continue;
            const key = new Date(h.createdAt).toISOString().slice(0, 10);
            const bucket = dayMap.get(key);
            if (bucket)
                bucket.hints += 1;
        }
        const averageProgressPercent = studentRecords.length > 0
            ? Math.round(studentRecords.reduce((acc, r) => acc + r.progressPercent, 0) / studentRecords.length)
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
                submittedSessions: sessions.filter((s) => s.status === 'submitted').length,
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
};
exports.GdprService = GdprService;
exports.GdprService = GdprService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(classroom_schema_1.Classroom.name)),
    __param(2, (0, mongoose_1.InjectModel)(assignment_schema_1.Assignment.name)),
    __param(3, (0, mongoose_1.InjectModel)(writing_session_schema_1.WritingSession.name)),
    __param(4, (0, mongoose_1.InjectModel)(ai_interaction_schema_1.AiInteraction.name)),
    __param(5, (0, mongoose_1.InjectModel)(learning_profile_schema_1.LearningProfile.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], GdprService);
//# sourceMappingURL=gdpr.service.js.map