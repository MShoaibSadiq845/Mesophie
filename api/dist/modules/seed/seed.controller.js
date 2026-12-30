"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.SeedController = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const user_schema_1 = require("../users/user.schema");
const classroom_schema_1 = require("../classrooms/classroom.schema");
const assignment_schema_1 = require("../assignments/assignment.schema");
const writing_session_schema_1 = require("../writing-sessions/writing-session.schema");
let SeedController = class SeedController {
    userModel;
    classroomModel;
    assignmentModel;
    sessionModel;
    constructor(userModel, classroomModel, assignmentModel, sessionModel) {
        this.userModel = userModel;
        this.classroomModel = classroomModel;
        this.assignmentModel = assignmentModel;
        this.sessionModel = sessionModel;
    }
    async seedDemo() {
        let teacher = await this.userModel.findOne({ email: 'teacher@mesophia.eu' }).exec();
        if (!teacher) {
            const passwordHash = await bcrypt.hash('Mesophia123!', 10);
            teacher = await this.userModel.create({
                role: 'teacher',
                name: 'Dr. Clara Weber',
                email: 'teacher@mesophia.eu',
                passwordHash,
            });
        }
        let classroom = await this.classroomModel.findOne({ joinCode: 'BIO-10A' }).exec();
        if (!classroom) {
            classroom = await this.classroomModel.create({
                teacherId: teacher._id,
                name: 'Biology & Ethics',
                gradeLevel: 'Grade 10A',
                joinCode: 'BIO-10A',
                studentIds: [],
            });
        }
        const pseudonyms = ['Student_01', 'Student_02', 'Student_03', 'Student_04'];
        const studentDocs = [];
        for (const p of pseudonyms) {
            let s = await this.userModel.findOne({ pseudonymId: p, classroomId: classroom._id }).exec();
            if (!s) {
                s = await this.userModel.create({
                    role: 'student',
                    pseudonymId: p,
                    classCode: classroom.joinCode,
                    teacherId: teacher._id,
                    classroomId: classroom._id,
                });
            }
            studentDocs.push(s);
            if (!classroom.studentIds.some((id) => id.toString() === s._id.toString())) {
                classroom.studentIds.push(s._id);
            }
        }
        await classroom.save();
        let assignment1 = await this.assignmentModel
            .findOne({ classroomId: classroom._id, title: 'Ethics of Gene Editing in Medicine' })
            .exec();
        if (!assignment1) {
            assignment1 = await this.assignmentModel.create({
                classroomId: classroom._id,
                teacherId: teacher._id,
                title: 'Ethics of Gene Editing in Medicine',
                instructions: 'Write a structured argument evaluating whether CRISPR gene editing should be used for non-critical human traits. Include at least one counter-argument.',
                subject: 'Biology Ethics',
                language: 'English',
                targetWordCount: 400,
                dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
                rubricCriteria: [
                    { name: 'Argument Clarity', weight: 35, description: 'Clear thesis and evidence' },
                    { name: 'Structure', weight: 30, description: 'Logical flow and paragraphs' },
                    { name: 'Critical Thinking', weight: 20, description: 'Counter-argument evaluation' },
                    { name: 'Grammar', weight: 15, description: 'Academic clarity' },
                ],
            });
        }
        let assignment2 = await this.assignmentModel
            .findOne({ classroomId: classroom._id, title: 'Klimaschutz und Verantwortung' })
            .exec();
        if (!assignment2) {
            assignment2 = await this.assignmentModel.create({
                classroomId: classroom._id,
                teacherId: teacher._id,
                title: 'Klimaschutz und Verantwortung',
                instructions: 'Erörtere die Rolle von Schulen und Jugendlichen im nachhaltigen Klimaschutz. Beziehe mindestens ein Gegenargument ein.',
                subject: 'Deutsch / Ethik',
                language: 'German',
                targetWordCount: 350,
                dueDate: new Date(Date.now() + 9 * 24 * 60 * 60 * 1000),
            });
        }
        const sampleStudent = studentDocs[3];
        let session = await this.sessionModel
            .findOne({ assignmentId: assignment1._id, studentId: sampleStudent._id })
            .exec();
        if (!session) {
            const now = Date.now();
            session = await this.sessionModel.create({
                assignmentId: assignment1._id,
                studentId: sampleStudent._id,
                status: 'draft',
                currentText: 'Gene editing opens remarkable doors for treating inherited diseases. However, applying it to enhance traits like height or intelligence raises deep questions about fairness.\n\nOn the other hand, some argue medical progress should not be slowed by fear.',
                wordCount: 40,
                rawInkData: [],
                revisionHistory: [
                    { timestamp: now - 180000, action: 'text_updated', textSnapshot: 'Gene editing opens remarkable doors.', pauseDuration: 0, note: 'Initial thesis drafted' },
                    { timestamp: now - 120000, action: 'pause_detected', textSnapshot: 'Gene editing opens remarkable doors for treating inherited diseases.', pauseDuration: 9200, note: 'Pause while planning counter-argument' },
                    { timestamp: now - 90000, action: 'hint_requested', textSnapshot: 'Gene editing opens remarkable doors for treating inherited diseases.', pauseDuration: 9200, note: 'Socratic hint requested' },
                    { timestamp: now - 30000, action: 'text_updated', textSnapshot: 'Gene editing opens remarkable doors for treating inherited diseases. However, applying it to enhance traits like height or intelligence raises deep questions about fairness.\n\nOn the other hand, some argue medical progress should not be slowed by fear.', pauseDuration: 2400, note: 'Added counter-argument paragraph' },
                ],
            });
        }
        return {
            seeded: true,
            teacherLogin: { email: 'teacher@mesophia.eu', password: 'Mesophia123!' },
            studentLogin: { joinCode: 'BIO-10A', pseudonymId: 'Student_04' },
        };
    }
};
exports.SeedController = SeedController;
__decorate([
    (0, common_1.Post)('demo'),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", []),
    __metadata("design:returntype", Promise)
], SeedController.prototype, "seedDemo", null);
exports.SeedController = SeedController = __decorate([
    (0, common_1.Controller)('seed'),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __param(1, (0, mongoose_1.InjectModel)(classroom_schema_1.Classroom.name)),
    __param(2, (0, mongoose_1.InjectModel)(assignment_schema_1.Assignment.name)),
    __param(3, (0, mongoose_1.InjectModel)(writing_session_schema_1.WritingSession.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model])
], SeedController);
//# sourceMappingURL=seed.controller.js.map