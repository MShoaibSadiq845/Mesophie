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
exports.AssignmentsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const assignment_schema_1 = require("./assignment.schema");
const classroom_schema_1 = require("../classrooms/classroom.schema");
let AssignmentsService = class AssignmentsService {
    assignmentModel;
    classroomModel;
    constructor(assignmentModel, classroomModel) {
        this.assignmentModel = assignmentModel;
        this.classroomModel = classroomModel;
    }
    parseAndValidateDueDate(dueDate) {
        if (!dueDate)
            return undefined;
        const parsed = new Date(dueDate);
        if (isNaN(parsed.getTime())) {
            throw new common_1.BadRequestException('Invalid due date format.');
        }
        if (parsed.getTime() < Date.now()) {
            throw new common_1.BadRequestException('Due date must be in the present or future.');
        }
        return parsed;
    }
    async create(dto, user) {
        const classroom = await this.classroomModel.findOne({ _id: dto.classroomId, deletedAt: null }).exec();
        if (!classroom)
            throw new common_1.NotFoundException('Classroom not found');
        if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('You can only create assignments for your own classroom.');
        }
        const validatedDueDate = this.parseAndValidateDueDate(dto.dueDate);
        const assignment = new this.assignmentModel({
            classroomId: new mongoose_2.Types.ObjectId(dto.classroomId),
            teacherId: new mongoose_2.Types.ObjectId(user.userId),
            title: dto.title,
            instructions: dto.instructions,
            subject: dto.subject || 'Critical Thinking',
            language: dto.language || 'English',
            targetWordCount: dto.targetWordCount || 300,
            rubricCriteria: dto.rubricCriteria || [
                { name: 'Argument Clarity', weight: 35, description: 'Clear thesis and supporting evidence' },
                { name: 'Structure & Flow', weight: 30, description: 'Logical paragraphs and transitions' },
                { name: 'Grammar & Style', weight: 20, description: 'Accurate language mechanics' },
                { name: 'Critical Thinking', weight: 15, description: 'Evaluates counter-arguments' },
            ],
            dueDate: validatedDueDate,
        });
        return assignment.save();
    }
    async findDueSoon(user) {
        const now = new Date();
        const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
        const filter = {
            deletedAt: null,
            dueDate: { $gt: now, $lte: twoHoursLater },
        };
        if (user.role === 'teacher') {
            filter.teacherId = new mongoose_2.Types.ObjectId(user.userId);
        }
        else if (user.role === 'student') {
            if (!user.classroomId)
                return [];
            filter.classroomId = new mongoose_2.Types.ObjectId(user.classroomId);
            if (user.teacherId && mongoose_2.Types.ObjectId.isValid(user.teacherId)) {
                filter.teacherId = new mongoose_2.Types.ObjectId(user.teacherId);
            }
        }
        const items = await this.assignmentModel
            .find(filter)
            .populate('classroomId', 'name gradeLevel joinCode')
            .sort({ dueDate: 1 })
            .exec();
        return items.map((a) => ({
            ...a.toObject(),
            id: a._id.toString(),
        }));
    }
    async findAll(user, classroomId) {
        const filter = { deletedAt: null };
        if (classroomId && mongoose_2.Types.ObjectId.isValid(classroomId)) {
            filter.classroomId = new mongoose_2.Types.ObjectId(classroomId);
        }
        if (user.role === 'teacher') {
            filter.teacherId = new mongoose_2.Types.ObjectId(user.userId);
        }
        else if (user.role === 'student') {
            if (!user.classroomId)
                return [];
            filter.classroomId = new mongoose_2.Types.ObjectId(user.classroomId);
            if (user.teacherId && mongoose_2.Types.ObjectId.isValid(user.teacherId)) {
                filter.teacherId = new mongoose_2.Types.ObjectId(user.teacherId);
            }
        }
        const items = await this.assignmentModel
            .find(filter)
            .populate('classroomId', 'name gradeLevel joinCode')
            .sort({ createdAt: -1 })
            .exec();
        return items.map((a) => ({
            ...a.toObject(),
            id: a._id.toString(),
        }));
    }
    async findOne(id, user) {
        if (!mongoose_2.Types.ObjectId.isValid(id))
            throw new common_1.NotFoundException('Assignment not found');
        const assignment = await this.assignmentModel
            .findOne({ _id: id, deletedAt: null })
            .populate('classroomId', 'name gradeLevel joinCode')
            .exec();
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (user.role === 'teacher' && assignment.teacherId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('Access denied.');
        }
        if (user.role === 'student') {
            const asgClassId = assignment.classroomId?._id?.toString() || assignment.classroomId?.toString();
            if (!user.classroomId || asgClassId !== user.classroomId) {
                throw new common_1.ForbiddenException('You can only access assignments for your own classroom.');
            }
            if (user.teacherId && assignment.teacherId.toString() !== user.teacherId) {
                throw new common_1.ForbiddenException('Access denied.');
            }
        }
        return { ...assignment.toObject(), id: assignment._id.toString() };
    }
    async update(id, dto, user) {
        const assignment = await this.assignmentModel.findOne({ _id: id, deletedAt: null }).exec();
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (user.role === 'teacher' && assignment.teacherId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('You can only edit your own assignments.');
        }
        if (dto.title !== undefined)
            assignment.title = dto.title;
        if (dto.instructions !== undefined)
            assignment.instructions = dto.instructions;
        if (dto.subject !== undefined)
            assignment.subject = dto.subject;
        if (dto.language !== undefined)
            assignment.language = dto.language;
        if (dto.targetWordCount !== undefined)
            assignment.targetWordCount = dto.targetWordCount;
        if (dto.rubricCriteria !== undefined)
            assignment.rubricCriteria = dto.rubricCriteria;
        if (dto.dueDate !== undefined) {
            assignment.dueDate = dto.dueDate ? this.parseAndValidateDueDate(dto.dueDate) : undefined;
        }
        return assignment.save();
    }
    async remove(id, user) {
        const assignment = await this.assignmentModel.findOne({ _id: id, deletedAt: null }).exec();
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (user.role === 'teacher' && assignment.teacherId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('You can only delete your own assignments.');
        }
        assignment.deletedAt = new Date();
        await assignment.save();
        return { message: 'Assignment deleted (soft delete).', id };
    }
};
exports.AssignmentsService = AssignmentsService;
exports.AssignmentsService = AssignmentsService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(assignment_schema_1.Assignment.name)),
    __param(1, (0, mongoose_1.InjectModel)(classroom_schema_1.Classroom.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model])
], AssignmentsService);
//# sourceMappingURL=assignments.service.js.map