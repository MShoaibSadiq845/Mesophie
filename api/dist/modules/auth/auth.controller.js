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
exports.AuthController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const auth_service_1 = require("./auth.service");
const auth_dto_1 = require("./dto/auth.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let AuthController = class AuthController {
    authService;
    configService;
    constructor(authService, configService) {
        this.authService = authService;
        this.configService = configService;
    }
    getCookieOptions() {
        const isSecure = this.configService.get('cookieSecure') ||
            process.env.NODE_ENV === 'production';
        return {
            httpOnly: true,
            sameSite: isSecure ? 'none' : 'lax',
            path: '/',
            secure: isSecure,
        };
    }
    setAuthCookie(res, token) {
        res.cookie('mesophia_token', token, {
            ...this.getCookieOptions(),
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
    }
    async register(dto) {
        const result = await this.authService.registerTeacher(dto);
        return {
            message: 'Teacher account created successfully.',
            user: result.user,
        };
    }
    async login(dto, res) {
        const result = await this.authService.loginTeacher(dto);
        this.setAuthCookie(res, result.accessToken);
        return result;
    }
    async studentLogin(dto, res) {
        const result = await this.authService.loginStudent(dto);
        this.setAuthCookie(res, result.accessToken);
        return result;
    }
    async logout(res) {
        res.clearCookie('mesophia_token', this.getCookieOptions());
        return { message: 'Logged out successfully' };
    }
    async me(user) {
        return this.authService.getMe(user.userId);
    }
    async updateProfile(user, dto) {
        return this.authService.updateProfile(user.userId, dto);
    }
    async googleAuth(res) {
        const clientId = this.configService.get('google.clientId');
        const clientSecret = this.configService.get('google.clientSecret');
        const callbackUrl = this.configService.get('google.callbackUrl');
        const frontendUrl = this.configService.get('frontendUrl') || 'http://localhost:3000';
        if (!clientId || !clientSecret || !callbackUrl) {
            return res.redirect(`${frontendUrl}/login?google_error=not_configured`);
        }
        const params = new URLSearchParams({
            client_id: clientId,
            redirect_uri: callbackUrl,
            response_type: 'code',
            scope: 'openid email profile',
            access_type: 'offline',
            prompt: 'select_account',
        });
        return res.redirect(`https://accounts.google.com/o/oauth2/v2/auth?${params.toString()}`);
    }
    async googleCallback(code, oauthError, res) {
        const frontendUrl = this.configService.get('frontendUrl') || 'http://localhost:3000';
        if (oauthError || !code) {
            return res.redirect(`${frontendUrl}/login?google_error=access_denied`);
        }
        const clientId = this.configService.get('google.clientId') || '';
        const clientSecret = this.configService.get('google.clientSecret') || '';
        const callbackUrl = this.configService.get('google.callbackUrl') || '';
        try {
            const tokenRes = await fetch('https://oauth2.googleapis.com/token', {
                method: 'POST',
                headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
                body: new URLSearchParams({
                    code,
                    client_id: clientId,
                    client_secret: clientSecret,
                    redirect_uri: callbackUrl,
                    grant_type: 'authorization_code',
                }),
            });
            if (!tokenRes.ok) {
                return res.redirect(`${frontendUrl}/login?google_error=token_exchange_failed`);
            }
            const tokenData = await tokenRes.json();
            const profileRes = await fetch('https://www.googleapis.com/oauth2/v3/userinfo', {
                headers: { Authorization: `Bearer ${tokenData.access_token}` },
            });
            if (!profileRes.ok) {
                return res.redirect(`${frontendUrl}/login?google_error=profile_fetch_failed`);
            }
            const profile = await profileRes.json();
            if (!profile?.email) {
                return res.redirect(`${frontendUrl}/login?google_error=no_email`);
            }
            const result = await this.authService.loginWithGoogleProfile({
                email: profile.email,
                name: profile.name,
                avatarUrl: profile.picture,
                googleId: profile.sub,
            });
            this.setAuthCookie(res, result.accessToken);
            return res.redirect(`${frontendUrl}/login?google_token=${encodeURIComponent(result.accessToken)}`);
        }
        catch (err) {
            if (err instanceof common_1.ForbiddenException) {
                return res.redirect(`${frontendUrl}/login?error=not_authorized`);
            }
            return res.redirect(`${frontendUrl}/login?google_error=server_error`);
        }
    }
};
exports.AuthController = AuthController;
__decorate([
    (0, common_1.Post)('register'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_dto_1.TeacherRegisterDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "register", null);
__decorate([
    (0, common_1.Post)('login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_dto_1.TeacherLoginDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "login", null);
__decorate([
    (0, common_1.Post)('student-login'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [auth_dto_1.StudentLoginDto, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "studentLogin", null);
__decorate([
    (0, common_1.Post)('logout'),
    __param(0, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "logout", null);
__decorate([
    (0, common_1.Get)('me'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "me", null);
__decorate([
    (0, common_1.Patch)('profile'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object, auth_dto_1.UpdateProfileDto]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "updateProfile", null);
__decorate([
    (0, common_1.Get)('google'),
    __param(0, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleAuth", null);
__decorate([
    (0, common_1.Get)('google/callback'),
    __param(0, (0, common_1.Query)('code')),
    __param(1, (0, common_1.Query)('error')),
    __param(2, (0, common_1.Res)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", Promise)
], AuthController.prototype, "googleCallback", null);
exports.AuthController = AuthController = __decorate([
    (0, common_1.Controller)('auth'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        config_1.ConfigService])
], AuthController);
//# sourceMappingURL=auth.controller.js.map