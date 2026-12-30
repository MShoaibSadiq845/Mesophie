import {
  Injectable,
  UnauthorizedException,
  ConflictException,
  NotFoundException,
  ForbiddenException,
} from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectModel } from '@nestjs/mongoose';
import { Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { UsersService } from '../users/users.service';
import { Classroom, ClassroomDocument } from '../classrooms/classroom.schema';
import { TeacherLoginDto, TeacherRegisterDto, StudentLoginDto, UpdateProfileDto } from './dto/auth.dto';

@Injectable()
export class AuthService {
  constructor(
    private usersService: UsersService,
    private jwtService: JwtService,
    @InjectModel(Classroom.name) private classroomModel: Model<ClassroomDocument>,
  ) {}

  private buildTokenPayload(user: any) {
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

  private sanitizeUser(user: any) {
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

  async registerTeacher(dto: TeacherRegisterDto) {
    const existing = await this.usersService.findByEmail(dto.email);
    if (existing) {
      throw new ConflictException('An account with this email already exists.');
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

  private assertNotRestricted(user: any) {
    if (user?.isRestricted) {
      const reason = user.restrictionReason ? ` Reason: ${user.restrictionReason}` : '';
      throw new ForbiddenException(
        `Your account has been restricted by an administrator.${reason}`,
      );
    }
  }

  async loginTeacher(dto: TeacherLoginDto) {
    const user = await this.usersService.findByEmail(dto.email, true);
    if (!user || !user.passwordHash || user.role === 'student') {
      throw new UnauthorizedException('Invalid email or password.');
    }
    const isValid = await bcrypt.compare(dto.password, user.passwordHash);
    if (!isValid) {
      throw new UnauthorizedException('Invalid email or password.');
    }
    this.assertNotRestricted(user);
    const accessToken = this.jwtService.sign(this.buildTokenPayload(user));
    return { accessToken, user: this.sanitizeUser(user) };
  }

  async loginStudent(dto: StudentLoginDto) {
    const normalizedCode = dto.joinCode.trim().toUpperCase();
    const normalizedPseudonym = dto.pseudonymId.trim();

    const classroom = await this.classroomModel
      .findOne({
        joinCode: normalizedCode,
        deletedAt: null,
      })
      .exec();

    if (!classroom) {
      throw new NotFoundException('Invalid class code. Please check with your teacher.');
    }

    const student = await this.usersService.findByPseudonymAndClassroom(
      normalizedPseudonym,
      classroom._id.toString(),
      normalizedCode,
    );

    if (!student) {
      throw new UnauthorizedException('Pseudonym ID not found in this classroom.');
    }
    this.assertNotRestricted(student);

    // Ensure student has teacherId & classCode backfilled if created before migration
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

  /**
   * Public Student Access Join (POST /api/students/join)
   * Validates classCode exists & is active. Logs in existing student or creates a new
   * pseudonymized student linked to that classroom's teacherId & classroomId.
   */
  async joinStudentByClassCode(dto: { classCode: string; pseudonymId: string }) {
    const normalizedCode = dto.classCode.trim().toUpperCase();
    const normalizedPseudonym = dto.pseudonymId.trim();

    const classroom = await this.classroomModel
      .findOne({
        $or: [{ joinCode: normalizedCode }, { classCode: normalizedCode }],
        deletedAt: null,
      })
      .exec();

    if (!classroom || classroom.isActive === false) {
      throw new NotFoundException('Invalid or inactive Class Code. Please check with your teacher.');
    }

    let student = await this.usersService.findByPseudonymAndClassroom(
      normalizedPseudonym,
      classroom._id.toString(),
      normalizedCode,
    );

    if (!student) {
      student = await this.usersService.create({
        role: 'student',
        pseudonymId: normalizedPseudonym,
        classCode: classroom.joinCode,
        teacherId: classroom.teacherId,
        classroomId: classroom._id as any,
        status: 'active',
        joinedAt: new Date(),
        isRestricted: false,
      });
      if (!classroom.studentIds.some((id) => id.toString() === student!._id.toString())) {
        classroom.studentIds.push(student._id as any);
        await classroom.save();
      }
    } else {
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

  async getMe(userId: string) {
    const user = await this.usersService.findById(userId);
    if (!user) throw new UnauthorizedException('User not found');
    let classroomInfo: any = {};
    if (user.classroomId) {
      const cls = await this.classroomModel.findOne({ _id: user.classroomId, deletedAt: null }).exec();
      if (cls) {
        classroomInfo = { classroomName: cls.name, joinCode: cls.joinCode, gradeLevel: cls.gradeLevel };
      }
    }
    return { ...this.sanitizeUser(user), ...classroomInfo };
  }

  async updateProfile(userId: string, dto: UpdateProfileDto) {
    const updates: any = {};
    if (dto.name !== undefined) updates.name = dto.name.trim();
    if (dto.address !== undefined) updates.address = dto.address.trim();
    if (dto.avatarUrl !== undefined) updates.avatarUrl = dto.avatarUrl;
    const updated = await this.usersService.update(userId, updates);
    return this.sanitizeUser(updated);
  }

  async loginWithGoogleProfile(profile: {
    email: string;
    name?: string;
    avatarUrl?: string;
    googleId: string;
  }) {
    let user = await this.usersService.findByEmail(profile.email);
    if (!user) {
      throw new ForbiddenException(
        'No teacher account found for this Google email. Please contact your school administrator.',
      );
    }
    const updates: any = {};
    if (!user.googleId) updates.googleId = profile.googleId;
    if (!user.avatarUrl && profile.avatarUrl) updates.avatarUrl = profile.avatarUrl;
    if (!user.name && profile.name) updates.name = profile.name;
    if (Object.keys(updates).length > 0) {
      user = await this.usersService.update(user._id.toString(), updates);
    }
    this.assertNotRestricted(user);
    const accessToken = this.jwtService.sign(this.buildTokenPayload(user));
    return { accessToken, user: this.sanitizeUser(user) };
  }
}
