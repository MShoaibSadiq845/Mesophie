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
Object.defineProperty(exports, "__esModule", { value: true });
exports.JwtStrategy = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const passport_1 = require("@nestjs/passport");
const passport_jwt_1 = require("passport-jwt");
const users_service_1 = require("../users/users.service");
const cookieOrBearerExtractor = (req) => {
    if (req && req.cookies && req.cookies.mesophia_token) {
        return req.cookies.mesophia_token;
    }
    return passport_jwt_1.ExtractJwt.fromAuthHeaderAsBearerToken()(req);
};
let JwtStrategy = class JwtStrategy extends (0, passport_1.PassportStrategy)(passport_jwt_1.Strategy) {
    usersService;
    constructor(configService, usersService) {
        super({
            jwtFromRequest: cookieOrBearerExtractor,
            ignoreExpiration: false,
            secretOrKey: configService.get('jwtSecret') || 'mesophia-dev-secret-change-in-production',
        });
        this.usersService = usersService;
    }
    async validate(payload) {
        if (!payload?.sub) {
            throw new common_1.UnauthorizedException('Invalid token');
        }
        const user = await this.usersService.findById(payload.sub);
        if (!user) {
            throw new common_1.UnauthorizedException('Account no longer exists.');
        }
        if (user.isRestricted) {
            const reason = user.restrictionReason ? ` Reason: ${user.restrictionReason}` : '';
            throw new common_1.ForbiddenException(`Your account has been restricted by an administrator.${reason}`);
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
};
exports.JwtStrategy = JwtStrategy;
exports.JwtStrategy = JwtStrategy = __decorate([
    (0, common_1.Injectable)(),
    __metadata("design:paramtypes", [config_1.ConfigService,
        users_service_1.UsersService])
], JwtStrategy);
//# sourceMappingURL=jwt.strategy.js.map