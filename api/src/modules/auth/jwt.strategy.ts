import { Injectable, UnauthorizedException, ForbiddenException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Request } from 'express';
import { UsersService } from '../users/users.service';

const cookieOrBearerExtractor = (req: Request): string | null => {
  if (req && req.cookies && req.cookies.mesophia_token) {
    return req.cookies.mesophia_token;
  }
  return ExtractJwt.fromAuthHeaderAsBearerToken()(req);
};

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    configService: ConfigService,
    private usersService: UsersService,
  ) {
    super({
      jwtFromRequest: cookieOrBearerExtractor,
      ignoreExpiration: false,
      secretOrKey: configService.get<string>('jwtSecret') || 'mesophia-dev-secret-change-in-production',
    });
  }

  async validate(payload: any) {
    if (!payload?.sub) {
      throw new UnauthorizedException('Invalid token');
    }
    const user = await this.usersService.findById(payload.sub);
    if (!user) {
      throw new UnauthorizedException('Account no longer exists.');
    }
    if (user.isRestricted) {
      const reason = user.restrictionReason ? ` Reason: ${user.restrictionReason}` : '';
      throw new ForbiddenException(
        `Your account has been restricted by an administrator.${reason}`,
      );
    }
    return {
      userId: user._id.toString(),
      role: user.role,
      email: user.email,
      name: user.name,
      pseudonymId: user.pseudonymId,
      teacherId: user.teacherId ? user.teacherId.toString() : payload.teacherId,
      classroomId: user.classroomId ? user.classroomId.toString() : payload.classroomId,
      classCode: user.classCode || payload.classCode,
    };
  }
}
