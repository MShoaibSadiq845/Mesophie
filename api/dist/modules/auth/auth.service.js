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
exports.AuthService = void 0;
const common_1 = require("@nestjs/common");
const jwt_1 = require("@nestjs/jwt");
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
const bcrypt = __importStar(require("bcrypt"));
const users_service_1 = require("../users/users.service");
const classroom_schema_1 = require("../classrooms/classroom.schema");
let AuthService = class AuthService {
    usersService;
    jwtService;
    classroomModel;
    constructor(usersService, jwtService, classroomModel) {
        this.usersService = usersService;
        this.jwtService = jwtService;
        this.classroomModel = classroomModel;
    }
    buildTokenPayload(user) {
        return {
            sub: user._id.toString(),
            role: user.role,
            email: user.email,
            name: user.name,
            pseudonymId: user.pseudonymId,
            teacherId: user.teacherId ? user.teacherId.toString() : undefined,
            classroomId: user.classroomId ? user.classroomId.toString() : undefined,
            classCode: user.classCode,
        };
    }
    sanitizeUser(user) {
        return {
            id: user._id.toString(),
            role: user.role,
            name: user.name,
            email: user.email,
            address: user.address || '',
            avatarUrl: user.avatarUrl || '',
            pseudonymId: user.pseudonymId,
            teacherId: user.teacherId ? user.teacherId.toString() : undefined,
            classroomId: user.classroomId ? user.classroomId.toString() : undefined,
            classCode: user.classCode,
        };
    }
    async registerTeacher(dto) {
        const existing = await this.usersService.findByEmail(dto.email);
        if (existing) {
            throw new common_1.ConflictException('An account with this email already exists.');
        }
        const passwordHash = await bcrypt.hash(dto.password, 10);
        const user = await this.usersService.create({
            name: dto.name,
            email: dto.email.toLowerCase(),
            passwordHash,
            role: dto.role === 'admin' ? 'admin' : 'teacher',
        });
        const accessToken = this.jwtService.sign(this.buildTokenPayload(user));
        return { accessToken, user: this.sanitizeUser(user) };
    }
    assertNotRestricted(user) {
        if (user?.isRestricted) {
            const reason = user.restrictionReason ? ` Reason: ${user.restrictionReason}` : '';
            throw new common_1.ForbiddenException(`Your account has been restricted by an administrator.${reason}`);
        }
    }
    async loginTeacher(dto) {
        const user = await this.usersService.findByEmail(dto.email, true);
        if (!user || !user.passwordHash || user.role === 'student') {
            throw new common_1.UnauthorizedException('Invalid email or password.');
        }
        const isValid = await bcrypt.compare(dto.password, user.passwordHash);
        if (!isValid) {
            throw new common_1.UnauthorizedException('Invalid email or password.');
        }
        this.assertNotRestricted(user);
        const accessToken = this.jwtService.sign(this.buildTokenPayload(user));
        return { accessToken, user: this.sanitizeUser(user) };
    }
    async loginStudent(dto) {
        const normalizedCode = dto.joinCode.trim().toUpperCase();
        const normalizedPseudonym = dto.pseudonymId.trim();
        const classroom = await this.classroomModel
            .findOne({
            joinCode: normalizedCode,
            deletedAt: null,
        })
            .exec();
        if (!classroom) {
            throw new common_1.NotFoundException('Invalid class code. Please check with your teacher.');
        }
        const student = await this.usersService.findByPseudonymAndClassroom(normalizedPseudonym, classroom._id.toString(), normalizedCode);
        if (!student) {
            throw new common_1.UnauthorizedException('Pseudonym ID not found in this classroom.');
        }
        this.assertNotRestricted(student);
        if (!student.teacherId || !student.classCode) {
            await this.usersService.update(student._id.toString(), {
                teacherId: classroom.teacherId,
                classCode: classroom.joinCode,
            });
            student.teacherId = classroom.teacherId;
            student.classCode = classroom.joinCode;
        }
        const accessToken = this.jwtService.sign(this.buildTokenPayload(student));
        return {
            accessToken,
            user: {
                ...this.sanitizeUser(student),
                classroomName: classroom.name,
                joinCode: classroom.joinCode,
                classCode: classroom.joinCode,
            },
        };
    }
    async joinStudentByClassCode(dto) {
        const normalizedCode = dto.classCode.trim().toUpperCase();
        const normalizedPseudonym = dto.pseudonymId.trim();
        const classroom = await this.classroomModel
            .findOne({
            $or: [{ joinCode: normalizedCode }, { classCode: normalizedCode }],
            deletedAt: null,
        })
            .exec();
        if (!classroom || classroom.isActive === false) {
            throw new common_1.NotFoundException('Invalid or inactive Class Code. Please check with your teacher.');
        }
        let student = await this.usersService.findByPseudonymAndClassroom(normalizedPseudonym, classroom._id.toString(), normalizedCode);
        if (!student) {
            student = await this.usersService.create({
                role: 'student',
                pseudonymId: normalizedPseudonym,
                classCode: classroom.joinCode,
                teacherId: classroom.teacherId,
                classroomId: classroom._id,
                status: 'active',
                joinedAt: new Date(),
                isRestricted: false,
            });
            if (!classroom.studentIds.some((id) => id.toString() === student._id.toString())) {
                classroom.studentIds.push(student._id);
                await classroom.save();
            }
        }
        else {
            this.assertNotRestricted(student);
            if (!student.teacherId || !student.classCode) {
                await this.usersService.update(student._id.toString(), {
                    teacherId: classroom.teacherId,
                    classCode: classroom.joinCode,
                });
                student.teacherId = classroom.teacherId;
                student.classCode = classroom.joinCode;
            }
        }
        const accessToken = this.jwtService.sign(this.buildTokenPayload(student));
        return {
            accessToken,
            user: {
                ...this.sanitizeUser(student),
                classroomName: classroom.name,
                joinCode: classroom.joinCode,
                classCode: classroom.joinCode,
            },
        };
    }
    async getMe(userId) {
        const user = await this.usersService.findById(userId);
        if (!user)
            throw new common_1.UnauthorizedException('User not found');
        let classroomInfo = {};
        if (user.classroomId) {
            const cls = await this.classroomModel.findOne({ _id: user.classroomId, deletedAt: null }).exec();
            if (cls) {
                classroomInfo = { classroomName: cls.name, joinCode: cls.joinCode, gradeLevel: cls.gradeLevel };
            }
        }
        return { ...this.sanitizeUser(user), ...classroomInfo };
    }
    async updateProfile(userId, dto) {
        const updates = {};
        if (dto.name !== undefined)
            updates.name = dto.name.trim();
        if (dto.address !== undefined)
            updates.address = dto.address.trim();
        if (dto.avatarUrl !== undefined)
            updates.avatarUrl = dto.avatarUrl;
        const updated = await this.usersService.update(userId, updates);
        return this.sanitizeUser(updated);
    }
    async loginWithGoogleProfile(profile) {
        let user = await this.usersService.findByEmail(profile.email);
        if (!user) {
            throw new common_1.ForbiddenException('No teacher account found for this Google email. Please contact your school administrator.');
        }
        const updates = {};
        if (!user.googleId)
            updates.googleId = profile.googleId;
        if (!user.avatarUrl && profile.avatarUrl)
            updates.avatarUrl = profile.avatarUrl;
        if (!user.name && profile.name)
            updates.name = profile.name;
        if (Object.keys(updates).length > 0) {
            user = await this.usersService.update(user._id.toString(), updates);
        }
        this.assertNotRestricted(user);
        const accessToken = this.jwtService.sign(this.buildTokenPayload(user));
        return { accessToken, user: this.sanitizeUser(user) };
    }
};
exports.AuthService = AuthService;
exports.AuthService = AuthService = __decorate([
    (0, common_1.Injectable)(),
    __param(2, (0, mongoose_1.InjectModel)(classroom_schema_1.Classroom.name)),
    __metadata("design:paramtypes", [users_service_1.UsersService,
        jwt_1.JwtService,
        mongoose_2.Model])
], AuthService);
//# sourceMappingURL=auth.service.js.map