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
exports.ClassroomSchema = exports.Classroom = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let Classroom = class Classroom {
    teacherId;
    name;
    gradeLevel;
    joinCode;
    classCode;
    isActive;
    studentIds;
    deletedAt;
};
exports.Classroom = Classroom;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Classroom.prototype, "teacherId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Classroom.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 'General', trim: true }),
    __metadata("design:type", String)
], Classroom.prototype, "gradeLevel", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, unique: true, uppercase: true, trim: true }),
    __metadata("design:type", String)
], Classroom.prototype, "joinCode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ uppercase: true, trim: true }),
    __metadata("design:type", String)
], Classroom.prototype, "classCode", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: true }),
    __metadata("design:type", Boolean)
], Classroom.prototype, "isActive", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [{ type: mongoose_2.Types.ObjectId, ref: 'User' }], default: [] }),
    __metadata("design:type", Array)
], Classroom.prototype, "studentIds", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: null }),
    __metadata("design:type", Date)
], Classroom.prototype, "deletedAt", void 0);
exports.Classroom = Classroom = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'classrooms' })
], Classroom);
exports.ClassroomSchema = mongoose_1.SchemaFactory.createForClass(Classroom);
//# sourceMappingURL=classroom.schema.js.map