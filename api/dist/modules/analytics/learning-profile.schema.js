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
exports.LearningProfileSchema = exports.LearningProfile = exports.RecurringErrorItem = void 0;
const mongoose_1 = require("@nestjs/mongoose");
const mongoose_2 = require("mongoose");
let RecurringErrorItem = class RecurringErrorItem {
    category;
    count;
    lastSeen;
    exampleTip;
};
exports.RecurringErrorItem = RecurringErrorItem;
__decorate([
    (0, mongoose_1.Prop)({ required: true }),
    __metadata("design:type", String)
], RecurringErrorItem.prototype, "category", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: 1 }),
    __metadata("design:type", Number)
], RecurringErrorItem.prototype, "count", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: Date, default: Date.now }),
    __metadata("design:type", Date)
], RecurringErrorItem.prototype, "lastSeen", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], RecurringErrorItem.prototype, "exampleTip", void 0);
exports.RecurringErrorItem = RecurringErrorItem = __decorate([
    (0, mongoose_1.Schema)({ _id: false })
], RecurringErrorItem);
let LearningProfile = class LearningProfile {
    studentId;
    recurringErrors;
    competencyScores;
    aiSummaryReport;
};
exports.LearningProfile = LearningProfile;
__decorate([
    (0, mongoose_1.Prop)({ type: mongoose_2.Types.ObjectId, ref: 'User', required: true, unique: true }),
    __metadata("design:type", mongoose_2.Types.ObjectId)
], LearningProfile.prototype, "studentId", void 0);
__decorate([
    (0, mongoose_1.Prop)({ type: [RecurringErrorItem], default: [] }),
    __metadata("design:type", Array)
], LearningProfile.prototype, "recurringErrors", void 0);
__decorate([
    (0, mongoose_1.Prop)({
        type: Object,
        default: {
            argumentation: 72,
            structure: 76,
            grammar: 80,
            criticalThinking: 70,
        },
    }),
    __metadata("design:type", Object)
], LearningProfile.prototype, "competencyScores", void 0);
__decorate([
    (0, mongoose_1.Prop)({ default: '' }),
    __metadata("design:type", String)
], LearningProfile.prototype, "aiSummaryReport", void 0);
exports.LearningProfile = LearningProfile = __decorate([
    (0, mongoose_1.Schema)({ timestamps: true, collection: 'learningProfiles' })
], LearningProfile);
exports.LearningProfileSchema = mongoose_1.SchemaFactory.createForClass(LearningProfile);
//# sourceMappingURL=learning-profile.schema.js.map