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
exports.ClassroomsController = void 0;
const common_1 = require("@nestjs/common");
const classrooms_service_1 = require("./classrooms.service");
const classroom_dto_1 = require("./dto/classroom.dto");
const jwt_auth_guard_1 = require("../../common/guards/jwt-auth.guard");
const roles_guard_1 = require("../../common/guards/roles.guard");
const roles_decorator_1 = require("../../common/decorators/roles.decorator");
const current_user_decorator_1 = require("../../common/decorators/current-user.decorator");
let ClassroomsController = class ClassroomsController {
    classroomsService;
    constructor(classroomsService) {
        this.classroomsService = classroomsService;
    }
    create(dto, user) {
        return this.classroomsService.create(dto, user);
    }
    findAll(user) {
        return this.classroomsService.findAll(user);
    }
    findOne(id, user) {
        return this.classroomsService.findOne(id, user);
    }
    update(id, dto, user) {
        return this.classroomsService.update(id, dto, user);
    }
    remove(id, user) {
        return this.classroomsService.remove(id, user);
    }
    getStudents(id, user, search, page, limit) {
        const p = Math.max(1, parseInt(page || '1', 10) || 1);
        const l = Math.min(50, Math.max(1, parseInt(limit || '10', 10) || 10));
        return this.classroomsService.getStudentsPaginated(id, user, search || '', p, l);
    }
    addStudents(id, dto, user) {
        return this.classroomsService.addStudents(id, dto, user);
    }
    updateStudent(id, studentId, dto, user) {
        return this.classroomsService.updateStudent(id, studentId, dto, user);
    }
    removeStudent(id, studentId, user) {
        return this.classroomsService.removeStudent(id, studentId, user);
    }
};
exports.ClassroomsController = ClassroomsController;
__decorate([
    (0, common_1.Post)(),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Body)()),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [classroom_dto_1.CreateClassroomDto, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "create", null);
__decorate([
    (0, common_1.Get)(),
    __param(0, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "findAll", null);
__decorate([
    (0, common_1.Get)(':id'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "findOne", null);
__decorate([
    (0, common_1.Patch)(':id'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, classroom_dto_1.UpdateClassroomDto, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "update", null);
__decorate([
    (0, common_1.Delete)(':id'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "remove", null);
__decorate([
    (0, common_1.Get)(':id/students'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, current_user_decorator_1.CurrentUser)()),
    __param(2, (0, common_1.Query)('search')),
    __param(3, (0, common_1.Query)('page')),
    __param(4, (0, common_1.Query)('limit')),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, Object, String, String, String]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "getStudents", null);
__decorate([
    (0, common_1.Post)(':id/students'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Body)()),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, classroom_dto_1.CreateStudentsDto, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "addStudents", null);
__decorate([
    (0, common_1.Patch)(':id/students/:studentId'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('studentId')),
    __param(2, (0, common_1.Body)()),
    __param(3, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, classroom_dto_1.UpdateStudentDto, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "updateStudent", null);
__decorate([
    (0, common_1.Delete)(':id/students/:studentId'),
    (0, roles_decorator_1.Roles)('teacher', 'admin'),
    __param(0, (0, common_1.Param)('id')),
    __param(1, (0, common_1.Param)('studentId')),
    __param(2, (0, current_user_decorator_1.CurrentUser)()),
    __metadata("design:type", Function),
    __metadata("design:paramtypes", [String, String, Object]),
    __metadata("design:returntype", void 0)
], ClassroomsController.prototype, "removeStudent", null);
exports.ClassroomsController = ClassroomsController = __decorate([
    (0, common_1.Controller)('classrooms'),
    (0, common_1.UseGuards)(jwt_auth_guard_1.JwtAuthGuard, roles_guard_1.RolesGuard),
    __metadata("design:paramtypes", [classrooms_service_1.ClassroomsService])
], ClassroomsController);
//# sourceMappingURL=classrooms.controller.js.map