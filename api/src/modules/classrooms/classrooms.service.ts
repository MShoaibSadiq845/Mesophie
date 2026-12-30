import {
  Injectable,
  NotFoundException,
  ForbiddenException,
  ConflictException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { Classroom, ClassroomDocument } from './classroom.schema';
import { UsersService } from '../users/users.service';
import { AuthUser } from '../../common/decorators/current-user.decorator';
import {
  CreateClassroomDto,
  CreateStudentsDto,
  UpdateClassroomDto,
  UpdateStudentDto,
} from './dto/classroom.dto';

@Injectable()
export class ClassroomsService {
  constructor(
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
    private usersService: UsersService,
  ) {}

  private generateJoinCode(name: string, grade: string): string {
    const clean = name.replace(/[^a-zA-Z]/g, '').toUpperCase().slice(0, 3) || 'CLS';
    const gr = grade.replace(/[^a-zA-Z0-9]/g, '').toUpperCase().slice(0, 3) || '10A';
    const rand = Math.floor(10 + Math.random() * 89);
    return `${clean}-${gr}-${rand}`;
  }

  async create(dto: CreateClassroomDto, user: AuthUser) {
    let joinCode = dto.joinCode?.trim().toUpperCase();
    if (!joinCode) {
      joinCode = this.generateJoinCode(dto.name, dto.gradeLevel || '10A');
    }
    const existing = await this.classroomModel.findOne({ joinCode }).exec();
    if (existing) {
      joinCode = `${joinCode}-${Math.floor(10 + Math.random() * 89)}`;
    }
    const classroom = new this.classroomModel({
      teacherId: new Types.ObjectId(user.userId),
      name: dto.name,
      gradeLevel: dto.gradeLevel || 'General',
      joinCode,
      classCode: joinCode,
      isActive: true,
      studentIds: [],
    });
    const saved = await classroom.save();
    return {
      ...saved.toObject(),
      id: saved._id.toString(),
      classCode: saved.joinCode,
      studentCount: 0,
    };
  }

  async findMyClasses(user: AuthUser) {
    const classes = await this.findAll(user);
    return classes.map((c: any) => ({
      ...c,
      classCode: c.classCode || c.joinCode,
      isActive: c.isActive !== false,
    }));
  }

  async getStudentsByTeacher(
    teacherId: string,
    user: AuthUser,
    params: { search?: string; classCode?: string; page?: number; limit?: number },
  ) {
    if (user.role === 'teacher' && teacherId !== user.userId) {
      throw new ForbiddenException('You can only view your own students.');
    }
    const { search = '', classCode = '', page = 1, limit = 10 } = params;
    const myClasses = await this.classroomModel
      .find({ teacherId: new Types.ObjectId(teacherId), deletedAt: null })
      .select('_id joinCode classCode name')
      .lean()
      .exec();
    const classIds = myClasses.map((c) => c._id);

    const filter: any = {
      role: 'student',
      deletedAt: null,
      $or: [
        { teacherId: new Types.ObjectId(teacherId) },
        { classroomId: { $in: classIds } },
      ],
    };
    if (classCode && classCode !== 'all') {
      filter.classCode = classCode.trim().toUpperCase();
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.pseudonymId = regex;
    }

    return this.usersService.findTeacherStudentsPaginated(filter, page, limit);
  }

  async findAll(user: AuthUser) {
    const filter: any = { deletedAt: null };
    if (user.role === 'teacher') {
      filter.teacherId = new Types.ObjectId(user.userId);
    } else if (user.role === 'student') {
      if (!user.classroomId) return [];
      filter._id = new Types.ObjectId(user.classroomId);
    }
    const classrooms = await this.classroomModel.find(filter).sort({ createdAt: -1 }).exec();
    const withCounts = await Promise.all(
      classrooms.map(async (c) => {
        const students = await this.usersService.findStudentsByClassroom(c._id.toString());
        return {
          ...c.toObject(),
          id: c._id.toString(),
          studentCount: students.length,
          students: students.map((s) => ({
            id: s._id.toString(),
            pseudonymId: s.pseudonymId,
            role: s.role,
            createdAt: (s as any).createdAt,
          })),
        };
      }),
    );
    return withCounts;
  }

  async findOne(id: string, user: AuthUser) {
    if (!Types.ObjectId.isValid(id)) throw new NotFoundException('Classroom not found');
    const classroom = await this.classroomModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You do not own this classroom.');
    }
    if (user.role === 'student' && user.classroomId !== id) {
      throw new ForbiddenException('Access denied.');
    }
    const students = await this.usersService.findStudentsByClassroom(id);
    return {
      ...classroom.toObject(),
      id: classroom._id.toString(),
      studentCount: students.length,
      students: students.map((s) => ({
        id: s._id.toString(),
        pseudonymId: s.pseudonymId,
        role: s.role,
        createdAt: (s as any).createdAt,
      })),
    };
  }

  async update(id: string, dto: UpdateClassroomDto, user: AuthUser) {
    const classroom = await this.classroomModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only edit your own classrooms.');
    }
    if (dto.name) classroom.name = dto.name;
    if (dto.gradeLevel) classroom.gradeLevel = dto.gradeLevel;
    if (dto.joinCode) {
      const code = dto.joinCode.trim().toUpperCase();
      const dup = await this.classroomModel.findOne({ joinCode: code, _id: { $ne: id } }).exec();
      if (dup) throw new ConflictException('Join code already in use.');
      classroom.joinCode = code;
      classroom.classCode = code;
      await this.usersService.updateStudentsClassCode(id, code);
    }
    return classroom.save();
  }

  async remove(id: string, user: AuthUser) {
    const classroom = await this.classroomModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only delete your own classrooms.');
    }
    classroom.deletedAt = new Date();
    await classroom.save();
    return { message: 'Classroom deleted (soft delete, recoverable for 30 days).', id };
  }

  async getStudentsPaginated(
    classroomId: string,
    user: AuthUser,
    search = '',
    page = 1,
    limit = 10,
  ) {
    if (!Types.ObjectId.isValid(classroomId)) throw new NotFoundException('Classroom not found');
    const classroom = await this.classroomModel.findOne({ _id: classroomId, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only view students in your own classroom.');
    }
    return this.usersService.findStudentsPaginated({
      classroomId,
      teacherId: user.role === 'teacher' ? user.userId : undefined,
      search,
      page,
      limit,
    });
  }

  async addStudents(id: string, dto: CreateStudentsDto, user: AuthUser) {
    const classroom = await this.classroomModel.findOne({ _id: id, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('You can only add students to your own classroom.');
    }

    const existing = await this.usersService.findStudentsByClassroom(id);
    const created: any[] = [];
    const ownerTeacherId = classroom.teacherId;
    const classCode = classroom.joinCode.trim().toUpperCase();

    if (dto.pseudonymId) {
      const dup = await this.usersService.findByPseudonymAndClassroom(dto.pseudonymId, id, classCode);
      if (dup) throw new ConflictException('This Pseudonym ID already exists in this class.');
      const student = await this.usersService.create({
        role: 'student',
        pseudonymId: dto.pseudonymId.trim(),
        classCode,
        teacherId: ownerTeacherId,
        classroomId: new Types.ObjectId(id),
      });
      classroom.studentIds.push(student._id as Types.ObjectId);
      created.push({
        id: student._id.toString(),
        pseudonymId: student.pseudonymId,
        classCode: student.classCode,
        teacherId: ownerTeacherId.toString(),
      });
    } else {
      const count = dto.count || 1;
      const prefix = (dto.prefix || 'Student').trim();
      let idx = existing.length + 1;
      for (let i = 0; i < count; i++) {
        let candidate = `${prefix}_${String(idx).padStart(2, '0')}`;
        while (await this.usersService.findByPseudonymAndClassroom(candidate, id, classCode)) {
          idx++;
          candidate = `${prefix}_${String(idx).padStart(2, '0')}`;
        }
        const student = await this.usersService.create({
          role: 'student',
          pseudonymId: candidate,
          classCode,
          teacherId: ownerTeacherId,
          classroomId: new Types.ObjectId(id),
        });
        classroom.studentIds.push(student._id as Types.ObjectId);
        created.push({
          id: student._id.toString(),
          pseudonymId: student.pseudonymId,
          classCode: student.classCode,
          teacherId: ownerTeacherId.toString(),
        });
        idx++;
      }
    }

    await classroom.save();
    return { created, joinCode: classroom.joinCode };
  }

  async updateStudent(classroomId: string, studentId: string, dto: UpdateStudentDto, user: AuthUser) {
    const classroom = await this.classroomModel.findOne({ _id: classroomId, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('Access denied.');
    }
    const updated = await this.usersService.update(studentId, { pseudonymId: dto.pseudonymId });
    return { id: updated._id.toString(), pseudonymId: updated.pseudonymId };
  }

  async removeStudent(classroomId: string, studentId: string, user: AuthUser) {
    const classroom = await this.classroomModel.findOne({ _id: classroomId, deletedAt: null }).exec();
    if (!classroom) throw new NotFoundException('Classroom not found');
    if (user.role === 'teacher' && classroom.teacherId.toString() !== user.userId) {
      throw new ForbiddenException('Access denied.');
    }
    await this.usersService.softDelete(studentId);
    classroom.studentIds = classroom.studentIds.filter((s) => s.toString() !== studentId);
    await classroom.save();
    return { message: 'Student pseudonym removed.', id: studentId };
  }
}
