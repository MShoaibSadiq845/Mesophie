import { Injectable, NotFoundException } from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { Model, Types } from 'mongoose';
import { User, UserDocument } from './user.schema';

@Injectable()
export class UsersService {
  constructor(@InjectModel(User.name) private userModel: Model<UserDocument>) {}

  async findByEmail(email: string, includePassword = false): Promise<UserDocument | null> {
    const query = this.userModel.findOne({ email: email.toLowerCase(), deletedAt: null });
    if (includePassword) {
      query.select('+passwordHash');
    }
    return query.exec();
  }

  async findById(id: string): Promise<UserDocument | null> {
    if (!Types.ObjectId.isValid(id)) return null;
    return this.userModel.findOne({ _id: id, deletedAt: null }).exec();
  }

  async findByPseudonymAndClassroom(
    pseudonymId: string,
    classroomId: string,
    classCode?: string,
  ): Promise<UserDocument | null> {
    const filter: any = {
      pseudonymId: {
        $regex: new RegExp(`^${pseudonymId.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
      },
      classroomId: new Types.ObjectId(classroomId),
      role: 'student',
      deletedAt: null,
    };
    if (classCode) {
      filter.$or = [
        { classCode: classCode.trim().toUpperCase() },
        { classCode: { $exists: false } },
        { classCode: null },
      ];
    }
    return this.userModel.findOne(filter).exec();
  }

  async create(data: Partial<User>): Promise<UserDocument> {
    const user = new this.userModel(data);
    return user.save();
  }

  async update(id: string, data: Partial<User>): Promise<UserDocument> {
    const updated = await this.userModel
      .findOneAndUpdate({ _id: id, deletedAt: null }, { $set: data }, { new: true })
      .exec();
    if (!updated) throw new NotFoundException('User not found');
    return updated;
  }

  async updateStudentsClassCode(classroomId: string, classCode: string): Promise<void> {
    await this.userModel
      .updateMany(
        { classroomId: new Types.ObjectId(classroomId), role: 'student', deletedAt: null },
        { $set: { classCode: classCode.trim().toUpperCase() } },
      )
      .exec();
  }

  async softDelete(id: string): Promise<void> {
    await this.userModel.findByIdAndUpdate(id, { $set: { deletedAt: new Date() } }).exec();
  }

  async hardDelete(id: string): Promise<void> {
    await this.userModel.findByIdAndDelete(id).exec();
  }

  async findStudentsByClassroom(classroomId: string, teacherId?: string): Promise<UserDocument[]> {
    const filter: any = {
      classroomId: new Types.ObjectId(classroomId),
      role: 'student',
      deletedAt: null,
    };
    if (teacherId && Types.ObjectId.isValid(teacherId)) {
      filter.$or = [
        { teacherId: new Types.ObjectId(teacherId) },
        { teacherId: { $exists: false } },
      ];
    }
    return this.userModel.find(filter).sort({ createdAt: -1, pseudonymId: 1 }).exec();
  }

  async findStudentsPaginated(params: {
    classroomId: string;
    teacherId?: string;
    search?: string;
    page?: number;
    limit?: number;
  }) {
    const { classroomId, teacherId, search = '', page = 1, limit = 10 } = params;
    const filter: any = {
      classroomId: new Types.ObjectId(classroomId),
      role: 'student',
      deletedAt: null,
    };
    if (teacherId && Types.ObjectId.isValid(teacherId)) {
      filter.$or = [
        { teacherId: new Types.ObjectId(teacherId) },
        { teacherId: { $exists: false } },
      ];
    }
    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
      filter.pseudonymId = regex;
    }

    const total = await this.userModel.countDocuments(filter).exec();
    const docs = await this.userModel
      .find(filter)
      .sort({ createdAt: -1, pseudonymId: 1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      data: docs.map((s: any) => ({
        id: s._id.toString(),
        pseudonymId: s.pseudonymId,
        classCode: s.classCode || '',
        teacherId: s.teacherId ? s.teacherId.toString() : undefined,
        classroomId: s.classroomId ? s.classroomId.toString() : undefined,
        isRestricted: !!s.isRestricted,
        status: s.isRestricted ? 'inactive' : s.status || 'active',
        joinedAt: s.joinedAt || s.createdAt,
        createdAt: s.createdAt,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }

  async findTeacherStudentsPaginated(filter: any, page = 1, limit = 10) {
    const total = await this.userModel.countDocuments(filter).exec();
    const docs = await this.userModel
      .find(filter)
      .populate('classroomId', 'name joinCode classCode')
      .sort({ joinedAt: -1, createdAt: -1 })
      .skip((page - 1) * limit)
      .limit(limit)
      .lean()
      .exec();

    const totalPages = Math.max(1, Math.ceil(total / limit));
    return {
      data: docs.map((s: any) => ({
        id: s._id.toString(),
        pseudonymId: s.pseudonymId,
        classCode: s.classCode || s.classroomId?.joinCode || '—',
        className: s.classroomId?.name || 'Class',
        classroomId: s.classroomId?._id?.toString() || s.classroomId?.toString(),
        isRestricted: !!s.isRestricted,
        status: s.isRestricted ? 'inactive' : s.status || 'active',
        joinedAt: s.joinedAt || s.createdAt,
        createdAt: s.createdAt,
      })),
      meta: {
        total,
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
    };
  }
}
