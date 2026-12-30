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
exports.AiTutorService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const config_1 = require("@nestjs/config");
const mongoose_2 = require("mongoose");
const ai_interaction_schema_1 = require("./ai-interaction.schema");
const writing_session_schema_1 = require("../writing-sessions/writing-session.schema");
const assignment_schema_1 = require("../assignments/assignment.schema");
const pii_scrubber_1 = require("./guardrails/pii-scrubber");
const socratic_agent_1 = require("./agents/socratic.agent");
let AiTutorService = class AiTutorService {
    interactionModel;
    sessionModel;
    assignmentModel;
    configService;
    constructor(interactionModel, sessionModel, assignmentModel, configService) {
        this.interactionModel = interactionModel;
        this.sessionModel = sessionModel;
        this.assignmentModel = assignmentModel;
        this.configService = configService;
    }
    async generateHint(dto, user) {
        if (!mongoose_2.Types.ObjectId.isValid(dto.sessionId)) {
            throw new common_1.NotFoundException('Writing session not found');
        }
        const session = await this.sessionModel.findOne({ _id: dto.sessionId, deletedAt: null }).exec();
        if (!session)
            throw new common_1.NotFoundException('Writing session not found');
        const assignment = await this.assignmentModel.findById(session.assignmentId).exec();
        const rawText = dto.currentText !== undefined ? dto.currentText : session.currentText || session.ocrText;
        const scrubResult = (0, pii_scrubber_1.scrubPii)(rawText || '');
        const { output, provider } = await (0, socratic_agent_1.runSocraticAgent)({
            scrubbedText: scrubResult.scrubbedText,
            assignmentTitle: assignment?.title || 'Essay Draft',
            instructions: assignment?.instructions || '',
            language: assignment?.language || 'English',
            pauseDurationMs: dto.pauseDurationMs || 0,
            apiKey: this.configService.get('openai.apiKey'),
            baseUrl: this.configService.get('openai.baseUrl'),
            model: this.configService.get('openai.model'),
        });
        const interaction = new this.interactionModel({
            sessionId: session._id,
            studentId: new mongoose_2.Types.ObjectId(user.userId),
            studentTextContext: scrubResult.scrubbedText.slice(0, 600),
            aiHintResponse: {
                guidingQuestions: output.guidingQuestions,
                structuralHint: output.structuralHint,
                focusArea: output.focusArea,
                encouragement: output.encouragement,
            },
            interventionType: output.interventionType,
            piiRedactionsCount: scrubResult.redactionsCount,
            provider,
        });
        const saved = await interaction.save();
        session.revisionHistory.push({
            timestamp: Date.now(),
            action: 'hint_requested',
            textSnapshot: rawText || '',
            pauseDuration: dto.pauseDurationMs || 0,
            note: `Socratic hint: ${output.focusArea}`,
        });
        await session.save();
        return {
            ...saved.toObject(),
            id: saved._id.toString(),
            redactedTypes: scrubResult.redactedTypes,
        };
    }
    async findAll(user) {
        const filter = { deletedAt: null };
        if (user.role === 'student') {
            filter.studentId = new mongoose_2.Types.ObjectId(user.userId);
        }
        const items = await this.interactionModel
            .find(filter)
            .populate({
            path: 'sessionId',
            select: 'assignmentId wordCount status',
            populate: { path: 'assignmentId', select: 'title subject' },
        })
            .sort({ createdAt: -1 })
            .limit(100)
            .exec();
        return items.map((i) => ({ ...i.toObject(), id: i._id.toString() }));
    }
    async findBySession(sessionId) {
        if (!mongoose_2.Types.ObjectId.isValid(sessionId))
            return [];
        const items = await this.interactionModel
            .find({ sessionId: new mongoose_2.Types.ObjectId(sessionId), deletedAt: null })
            .sort({ createdAt: -1 })
            .exec();
        return items.map((i) => ({ ...i.toObject(), id: i._id.toString() }));
    }
    async remove(id, user) {
        const item = await this.interactionModel.findOne({ _id: id, deletedAt: null }).exec();
        if (!item)
            throw new common_1.NotFoundException('Hint not found');
        if (user.role === 'student' && item.studentId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('You can only delete your own hints.');
        }
        item.deletedAt = new Date();
        await item.save();
        return { message: 'AI hint deleted.', id };
    }
};
exports.AiTutorService = AiTutorService;
exports.AiTutorService = AiTutorService = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(ai_interaction_schema_1.AiInteraction.name)),
    __param(1, (0, mongoose_1.InjectModel)(writing_session_schema_1.WritingSession.name)),
    __param(2, (0, mongoose_1.InjectModel)(assignment_schema_1.Assignment.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        mongoose_2.Model,
        config_1.ConfigService])
], AiTutorService);
//# sourceMappingURL=ai-tutor.service.js.map