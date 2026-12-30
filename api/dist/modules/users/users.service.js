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
exports.UsersService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const user_schema_1 = require("./user.schema");
let UsersService = class UsersService {
    userModel;
    constructor(userModel) {
        this.userModel = userModel;
    }
    async findByEmail(email, includePassword = false) {
        const query = this.userModel.findOne({ email: email.toLowerCase(), deletedAt: null });
        if (includePassword) {
            query.select('+passwordHash');
        }
        return query.exec();
    }
    async findById(id) {
        if (!mongoose_2.Types.ObjectId.isValid(id))
            return null;
        return this.userModel.findOne({ _id: id, deletedAt: null }).exec();
    }
    async findByPseudonymAndClassroom(pseudonymId, classroomId, classCode) {
        const filter = {
            pseudonymId: {
                $regex: new RegExp(`^${pseudonymId.trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i'),
            },
            classroomId: new mongoose_2.Types.ObjectId(classroomId),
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
    async create(data) {
        const user = new this.userModel(data);
        return user.save();
    }
    async update(id, data) {
        const updated = await this.userModel
            .findOneAndUpdate({ _id: id, deletedAt: null }, { $set: data }, { new: true })
            .exec();
        if (!updated)
            throw new common_1.NotFoundException('User not found');
        return updated;
    }
    async updateStudentsClassCode(classroomId, classCode) {
        await this.userModel
            .updateMany({ classroomId: new mongoose_2.Types.ObjectId(classroomId), role: 'student', deletedAt: null }, { $set: { classCode: classCode.trim().toUpperCase() } })
            .exec();
    }
    async softDelete(id) {
        await this.userModel.findByIdAndUpdate(id, { $set: { deletedAt: new Date() } }).exec();
    }
    async hardDelete(id) {
        await this.userModel.findByIdAndDelete(id).exec();
    }
    async findStudentsByClassroom(classroomId, teacherId) {
        const filter = {
            classroomId: new mongoose_2.Types.ObjectId(classroomId),
            role: 'student',
            deletedAt: null,
        };
        if (teacherId && mongoose_2.Types.ObjectId.isValid(teacherId)) {
            filter.$or = [
                { teacherId: new mongoose_2.Types.ObjectId(teacherId) },
                { teacherId: { $exists: false } },
            ];
        }
        return this.userModel.find(filter).sort({ createdAt: -1, pseudonymId: 1 }).exec();
    }
    async findStudentsPaginated(params) {
        const { classroomId, teacherId, search = '', page = 1, limit = 10 } = params;
        const filter = {
            classroomId: new mongoose_2.Types.ObjectId(classroomId),
            role: 'student',
            deletedAt: null,
        };
        if (teacherId && mongoose_2.Types.ObjectId.isValid(teacherId)) {
            filter.$or = [
                { teacherId: new mongoose_2.Types.ObjectId(teacherId) },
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
            data: docs.map((s) => ({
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
    async findTeacherStudentsPaginated(filter, page = 1, limit = 10) {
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
            data: docs.map((s) => ({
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
};
exports.UsersService = UsersService;
exports.UsersService = UsersService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(user_schema_1.User.name)),
    __metadata("design:paramtypes", [mongoose_2.Model])
], UsersService);
//# sourceMappingURL=users.service.js.map