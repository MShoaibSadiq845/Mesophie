import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  BadRequestException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Assignment, AssignmentDocument } from './assignment.schema';
import { Classroom, ClassroomDocument } from '../classrooms/classroom.schema';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import { CreateAssignmentDto, UpdateAssignmentDto } from './dto/assignment.dto';

@Injectable()
export class AssignmentsService {
  constructor(
    @InjectModel(Assignment.name) private assignmentModel: Model<AssignmentDocument>,
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
  ) {}

  private parseAndValidateDueDate(dueDate?: string): Date | undefined {
    if (!dueDate) return undefined;
    const parsed = new Date(dueDate);
    if (isNaN(parsed.getTime())) {
      throw new BadRequestException('Invalid due date format.');
    }
    if (parsed.getTime() < Date.now()) {
      throw new BadRequestException('Due date must be in the present or future.');
    }
    return parsed;
  }

  async create(dto: CreateAssignmentDto, user: AuthUser) {
    const classroom = await this.classroomModel.findOne({ _id: dto.classroomId, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only create assignments for your own classroom.');
    }
    const validatedDueDate = this.parseAndValidateDueDate(dto.dueDate);
    const assignment = new this.assignmentModel({
      classroomId: new Types.ObjectId(dto.classroomId),
      teacherId: new Types.ObjectId(user.userId),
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

  async findDueSoon(user: AuthUser) {
    const now = new Date();
    const twoHoursLater = new Date(now.getTime() + 2 * 60 * 60 * 1000);
    const filter: any = {
      deletedAt: null,
      dueDate: { $gt: now, $lte: twoHoursLater },
    };
    if (user.role === 'teacher') {
      filter.teacherId = new Types.ObjectId(user.userId);
    } else if (user.role === 'student') {
      if (!user.classroomId) return [];
      filter.classroomId = new Types.ObjectId(user.classroomId);
      if (user.teacherId && Types.ObjectId.isValid(user.teacherId)) {
        filter.teacherId = new Types.ObjectId(user.teacherId);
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

  async findAll(user: AuthUser, classroomId?: string) {
    const filter: any = { deletedAt: null };
    if (classroomId && Types.ObjectId.isValid(classroomId)) {
      filter.classroomId = new Types.ObjectId(classroomId);
    }
    if (user.role === 'teacher') {
      filter.teacherId = new Types.ObjectId(user.userId);
    } else if (user.role === 'student') {
      if (!user.classroomId) return [];
      filter.classroomId = new Types.ObjectId(user.classroomId);
      if (user.teacherId && Types.ObjectId.isValid(user.teacherId)) {
        filter.teacherId = new Types.ObjectId(user.teacherId);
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

  async findOne(id: string, user: AuthUser) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Assignment not found');
    const assignment = await this.assignmentModel
      .findOne({ _id: id, deletedAt: null })
      .populate('classroomId', 'name gradeLevel joinCode')
      .exec();
    if (!assignment) throw new NotFoundException('Assignment not found');
    if (user.role === 'teacher' && assignment.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('Access denied.');
    }
    if (user.role === 'student') {
      const asgClassId = (assignment.classroomId as any)?._id?.toString() || assignment.classroomId?.toString();
      if (!user.classroomId || asgClassId !== user.classroomId) {
        throw new ForbiddenException('You can only access assignments for your own classroom.');
      }
      if (user.teacherId && assignment.teacherId.toString() !== user.teacherId) {
        throw new ForbiddenException('Access denied.');
      }
    }
    return { ...assignment.toObject(), id: assignment._id.toString() };
  }

  async update(id: string, dto: UpdateAssignmentDto, user: AuthUser) {
    const assignment = await this.assignmentModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!assignment) throw new NotFoundException('Assignment not found');
    if (user.role === 'teacher' && assignment.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only edit your own assignments.');
    }
    if (dto.title !== undefined) assignment.title = dto.title;
    if (dto.instructions !== undefined) assignment.instructions = dto.instructions;
    if (dto.subject !== undefined) assignment.subject = dto.subject;
    if (dto.language !== undefined) assignment.language = dto.language;
    if (dto.targetWordCount !== undefined) assignment.targetWordCount = dto.targetWordCount;
    if (dto.rubricCriteria !== undefined) assignment.rubricCriteria = dto.rubricCriteria as any;
    if (dto.dueDate !== undefined) {
      assignment.dueDate = dto.dueDate ? this.parseAndValidateDueDate(dto.dueDate) : undefined;
    }
    return assignment.save();
  }

  async remove(id: string, user: AuthUser) {
    const assignment = await this.assignmentModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!assignment) throw new NotFoundException('Assignment not found');
    if (user.role === 'teacher' && assignment.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only delete your own assignments.');
    }
    assignment.deletedAt = new Date();
    await assignment.save();
    return { message: 'Assignment deleted (soft delete).', id };
  }
}
