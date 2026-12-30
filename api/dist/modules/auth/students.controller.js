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
exports.StudentsController = void 0;
const common_1 = require("@nestjs/common");
const config_1 = require("@nestjs/config");
const class_validator_1 = require("class-validator");
const auth_service_1 = require("./auth.service");
class StudentJoinDto {
    classCode;
    pseudonymId;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(3),
    __metadata("design:type", String)
], StudentJoinDto.prototype, "classCode", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(2),
    __metadata("design:type", String)
], StudentJoinDto.prototype, "pseudonymId", void 0);
let StudentsController = class StudentsController {
    authService;
    configService;
    constructor(authService, configService) {
        this.authService = authService;
        this.configService = configService;
    }
    async join(dto, res) {
        const result = await this.authService.joinStudentByClassCode(dto);
        const isSecure = this.configService.get('cookieSecure') ||
            process.env.NODE_ENV === 'production';
        res.cookie('mesophia_token', result.accessToken, {
            httpOnly: true,
            sameSite: isSecure ? 'none' : 'lax',
            path: '/',
            secure: isSecure,
            maxAge: 7 * 24 * 60 * 60 * 1000,
        });
        return result;
    }
};
exports.StudentsController = StudentsController;
__decorate([
    (0, common_1.Post)('join'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, common_1.Res)({ passthrough: true })),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [StudentJoinDto, Object]),
    __metadata("design:returntype", Promise)
], StudentsController.prototype, "join", null);
exports.StudentsController = StudentsController = __decorate([
    (0, common_1.Controller)('students'),
    __metadata("design:paramtypes", [auth_service_1.AuthService,
        config_1.ConfigService])
], StudentsController);
//# sourceMappingURL=students.controller.js.map