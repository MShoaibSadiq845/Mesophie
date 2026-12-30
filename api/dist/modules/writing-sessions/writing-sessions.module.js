"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.WritingSessionsModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const writing_session_schema_1 = require("./writing-session.schema");
const writing_sessions_service_1 = require("./writing-sessions.service");
const writing_sessions_controller_1 = require("./writing-sessions.controller");
const assignment_schema_1 = require("../assignments/assignment.schema");
const analytics_module_1 = require("../analytics/analytics.module");
let WritingSessionsModule = class WritingSessionsModule {
};
exports.WritingSessionsModule = WritingSessionsModule;
exports.WritingSessionsModule = WritingSessionsModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: writing_session_schema_1.WritingSession.name, schema: writing_session_schema_1.WritingSessionSchema },
                { name: assignment_schema_1.Assignment.name, schema: assignment_schema_1.AssignmentSchema },
            ]),
            analytics_module_1.AnalyticsModule,
        ],
        controllers: [writing_sessions_controller_1.WritingSessionsController],
        providers: [writing_sessions_service_1.WritingSessionsService],
        exports: [writing_sessions_service_1.WritingSessionsService, mongoose_1.MongooseModule],
    })
], WritingSessionsModule);
//# sourceMappingURL=writing-sessions.module.js.map