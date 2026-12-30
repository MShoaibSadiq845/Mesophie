"use strict";
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.AiTutorModule = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const ai_interaction_schema_1 = require("./ai-interaction.schema");
const ai_tutor_service_1 = require("./ai-tutor.service");
const ai_tutor_controller_1 = require("./ai-tutor.controller");
const writing_session_schema_1 = require("../writing-sessions/writing-session.schema");
const assignment_schema_1 = require("../assignments/assignment.schema");
let AiTutorModule = class AiTutorModule {
};
exports.AiTutorModule = AiTutorModule;
exports.AiTutorModule = AiTutorModule = __decorate([
    (0, common_1.Module)({
        imports: [
            mongoose_1.MongooseModule.forFeature([
                { name: ai_interaction_schema_1.AiInteraction.name, schema: ai_interaction_schema_1.AiInteractionSchema },
                { name: writing_session_schema_1.WritingSession.name, schema: writing_session_schema_1.WritingSessionSchema },
                { name: assignment_schema_1.Assignment.name, schema: assignment_schema_1.AssignmentSchema },
            ]),
        ],
        controllers: [ai_tutor_controller_1.AiTutorController],
        providers: [ai_tutor_service_1.AiTutorService],
        exports: [ai_tutor_service_1.AiTutorService, mongoose_1.MongooseModule],
    })
], AiTutorModule);
//# sourceMappingURL=ai-tutor.module.js.map