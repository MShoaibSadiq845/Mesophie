"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AnalyticsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const learning_profile_schema_1 = require("./learning-profile.schema");
const analytics_service_1 = require("./analytics.service");
const analytics_controller_1 = require("./analytics.controller");
const writing_session_schema_1 = require("../writing-sessions/writing-session.schema");
const assignment_schema_1 = require("../assignments/assignment.schema");
const classroom_schema_1 = require("../classrooms/classroom.schema");
const user_schema_1 = require("../users/user.schema");
const ai_interaction_schema_1 = require("../ai-tutor/ai-interaction.schema");
let AnalyticsModule = class AnalyticsModule {
};
exports.AnalyticsModule = AnalyticsModule;
exports.AnalyticsModule = AnalyticsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: learning_profile_schema_1.LearningProfile.name, schema: learning_profile_schema_1.LearningProfileSchema },
                { name: writing_session_schema_1.WritingSession.name, schema: writing_session_schema_1.WritingSessionSchema },
                { name: assignment_schema_1.Assignment.name, schema: assignment_schema_1.AssignmentSchema },
                { name: classroom_schema_1.Classroom.name, schema: classroom_schema_1.ClassroomSchema },
                { name: user_schema_1.User.name, schema: user_schema_1.UserSchema },
                { name: ai_interaction_schema_1.AiInteraction.name, schema: ai_interaction_schema_1.AiInteractionSchema },
            ]),
        ],
        controllers: [analytics_controller_1.AnalyticsController],
        providers: [analytics_service_1.AnalyticsService],
        exports: [analytics_service_1.AnalyticsService, mongoose_1.MongooseModule],
    })
], AnalyticsModule);
//# sourceMappingURL=analytics.module.js.map