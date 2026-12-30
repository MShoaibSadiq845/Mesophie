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
exports.AssignmentSchema = exports.Assignment = exports.RubricCriterion = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let RubricCriterion = class RubricCriterion {
    name;
    weight;
    description;
};
exports.RubricCriterion = RubricCriterion;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], RubricCriterion.prototype, "name", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 25 }),
    __metadata("design:type", Number)
], RubricCriterion.prototype, "weight", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], RubricCriterion.prototype, "description", void 0);
exports.RubricCriterion = RubricCriterion = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], RubricCriterion);
let Assignment = class Assignment {
    classroomId;
    teacherId;
    title;
    instructions;
    subject;
    language;
    targetWordCount;
    rubricCriteria;
    dueDate;
    deletedAt;
};
exports.Assignment = Assignment;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Classroom', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Assignment.prototype, "classroomId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], Assignment.prototype, "teacherId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, trim: true }),
    __metadata("design:type", String)
], Assignment.prototype, "title", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], Assignment.prototype, "instructions", void 0);
__decorate([
    (0, mongoose_1.Prop)({ required: true, default: 'General Writing' }),
    __metadata("design:type", String)
], Assignment.prototype, "subject", void 0);
__decorate([
    (0, mongoose_1.Prop)({ enum: ['English', 'German'], default: 'English' }),
    __metadata("design:type", String)
], Assignment.prototype, "language", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 300 }),
    __metadata("design:type", Number)
], Assignment.prototype, "targetWordCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [RubricCriterion], default: [] }),
    __metadata("design:type", Array)
], Assignment.prototype, "rubricCriteria", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], Assignment.prototype, "dueDate", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: null }),
    __metadata("design:type", Date)
], Assignment.prototype, "deletedAt", void 0);
exports.Assignment = Assignment = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'assignments' })
], Assignment);
exports.AssignmentSchema = mongoose_1.SchemaFactory.createForClass(Assignment);
//# sourceMappingURL=assignment.schema.js.map