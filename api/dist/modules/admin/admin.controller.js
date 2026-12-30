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
exports.AdminController = void 0;
const common_1 = require("@nestjs/common");
const class_validator_1 = require("class-validator");
const admin_service_1 = require("./admin.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
class RestrictUserDto {
    isRestricted;
    reason;
}
__decorate([
    (0, class_validator_1.IsBoolean)(),
    __metadata("design:type", Boolean)
], RestrictUserDto.prototype, "isRestricted", void 0);
__decorate([
    (0, class_validator_1.IsOptional)(),
    (0, class_validator_1.IsString)(),
    __metadata("design:type", String)
], RestrictUserDto.prototype, "reason", void 0);
class CreateTeacherDto {
    fullName;
    email;
    password;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(2),
    __metadata("design:type", String)
], CreateTeacherDto.prototype, "fullName", void 0);
__decorate([
    (0, class_validator_1.IsEmail)(),
    __metadata("design:type", String)
], CreateTeacherDto.prototype, "email", void 0);
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], CreateTeacherDto.prototype, "password", void 0);
class UpdateTeacherPasswordDto {
    password;
}
__decorate([
    (0, class_validator_1.IsString)(),
    (0, class_validator_1.MinLength)(6),
    __metadata("design:type", String)
], UpdateTeacherPasswordDto.prototype, "password", void 0);
let AdminController = class AdminController {
    adminService;
    constructor(adminService) {
        this.adminService = adminService;
    }
    parsePage(page) {
        const n = parseInt(page || '1', 10);
        return Number.isFinite(n) && n >= 1 ? n : 1;
    }
    parseLimit(limit) {
        const n = parseInt(limit || '10', 10);
        return Number.isFinite(n) && n >= 1 && n <= 50 ? n : 10;
    }
    getOverview(days) {
        return this.adminService.getOverview(days === '30' ? 30 : 7);
    }
    getTeachers(search, status, page, limit) {
        return this.adminService.getTeachers(search || '', status || 'all', this.parsePage(page), this.parseLimit(limit));
    }
    createTeacher(dto) {
        return this.adminService.createTeacher(dto);
    }
    updateTeacherPassword(id, dto) {
        return this.adminService.updateTeacherPassword(id, dto.password);
    }
    getTeachersSummary(search, status, page, limit) {
        return this.adminService.getTeachersSummary(search || '', status || 'all', this.parsePage(page), this.parseLimit(limit));
    }
    getStudents(search, status, page, limit) {
        return this.adminService.getStudents(search || '', status || 'all', this.parsePage(page), this.parseLimit(limit));
    }
    getClassrooms(search, page, limit) {
        return this.adminService.getClassrooms(search || '', this.parsePage(page), this.parseLimit(limit));
    }
    getRestrictions(search, page, limit) {
        return this.adminService.getRestrictions(search || '', this.parsePage(page), this.parseLimit(limit));
    }
    updateRestriction(id, dto, admin) {
        return this.adminService.updateUserRestriction(id, admin.userId, dto);
    }
    getPlatformData(search) {
        return this.adminService.getPlatformData(search || '');
    }
};
exports.AdminController = AdminController;
__decorate([
    (0, common_1.Get)('overview'),
    __param(0, (0, common_1.Query)('days')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getOverview", null);
__decorate([
    (0, common_1.Get)('teachers'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getTeachers", null);
__decorate([
    (0, common_1.Post)('teachers'),
    __param(0, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [CreateTeacherDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "createTeacher", null);
__decorate([
    (0, common_1.Patch)('teachers/:id/password'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, UpdateTeacherPasswordDto]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateTeacherPassword", null);
__decorate([
    (0, common_1.Get)('teachers-summary'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getTeachersSummary", null);
__decorate([
    (0, common_1.Get)('students'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('status')),
    __param(2, (0, common_1.Query)('page')),
    __param(3, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getStudents", null);
__decorate([
    (0, common_1.Get)('classrooms'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getClassrooms", null);
__decorate([
    (0, common_1.Get)('restrictions'),
    __param(0, (0, common_1.Query)('search')),
    __param(1, (0, common_1.Query)('page')),
    __param(2, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getRestrictions", null);
__decorate([
    (0, common_1.Patch)('users/:id/restriction'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, RestrictUserDto, Object]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "updateRestriction", null);
__decorate([
    (0, common_1.Get)('data'),
    __param(0, (0, common_1.Query)('search')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String]),
    __metadata("design:returntype", void 0)
], AdminController.prototype, "getPlatformData", null);
exports.AdminController = AdminController = __decorate([
    (0, common_1.Controller)('admin'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    (0, roles_decorator_1.Roles)('admin'),
    __metadata("design:paramtypes", [admin_service_1.AdminService])
], AdminController);
//# sourceMappingURL=admin.controller.js.map