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
exports.TeachersController = void 0;
const common_1 = require("@nestjs/common");
const classrooms_service_1 = require("./classrooms.service");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let TeachersController = class TeachersController {
    classroomsService;
    constructor(classroomsService) {
        this.classroomsService = classroomsService;
    }
    getTeacherStudents(teacherId, user, search, classCode, page, limit) {
        const p = Math.max(1, parseInt(page || '1', 10) || 1);
        const l = Math.min(50, Math.max(1, parseInt(limit || '10', 10) || 10));
        return this.classroomsService.getStudentsByTeacher(teacherId, user, {
            search: search || '',
            classCode: classCode || '',
            page: p,
            limit: l,
        });
    }
};
exports.TeachersController = TeachersController;
__decorate([
    (0, common_1.Get)(':teacherId/students'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('teacherId')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('classCode')),
    __param(4, (0, common_1.Query)('page')),
    __param(5, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String, String]),
    __metadata("design:returntype", void 0)
], TeachersController.prototype, "getTeacherStudents", null);
exports.TeachersController = TeachersController = __decorate([
    (0, common_1.Controller)('teachers'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [classrooms_service_1.ClassroomsService])
], TeachersController);
//# sourceMappingURL=teachers.controller.js.map