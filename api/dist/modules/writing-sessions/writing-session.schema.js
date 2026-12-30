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
exports.WritingSessionSchema = exports.WritingSession = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let WritingSession = class WritingSession {
    assignmentId;
    studentId;
    status;
    currentText;
    ocrText;
    rawInkData;
    revisionHistory;
    wordCount;
    totalPauseMs;
    deletionCount;
    submittedAt;
    deletedAt;
};
exports.WritingSession = WritingSession;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'Assignment', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], WritingSession.prototype, "assignmentId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], WritingSession.prototype, "studentId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ enum: ['draft', 'submitted'], default: 'draft' }),
    __metadata("design:type", String)
], WritingSession.prototype, "status", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], WritingSession.prototype, "currentText", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], WritingSession.prototype, "ocrText", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], WritingSession.prototype, "rawInkData", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [Object], default: [] }),
    __metadata("design:type", Array)
], WritingSession.prototype, "revisionHistory", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WritingSession.prototype, "wordCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WritingSession.prototype, "totalPauseMs", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 0 }),
    __metadata("design:type", Number)
], WritingSession.prototype, "deletionCount", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date }),
    __metadata("design:type", Date)
], WritingSession.prototype, "submittedAt", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: null }),
    __metadata("design:type", Date)
], WritingSession.prototype, "deletedAt", void 0);
exports.WritingSession = WritingSession = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'writingSessions' })
], WritingSession);
exports.WritingSessionSchema = mongoose_1.SchemaFactory.createForClass(WritingSession);
//# sourceMappingURL=writing-session.schema.js.map