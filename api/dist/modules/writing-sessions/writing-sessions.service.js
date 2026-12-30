"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __decorate = (this && this.__decorate) || function (decorators, target, key, desc) {
    var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
    if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
    else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
    return c > 3 && r && Object.defineProperty(target, key, r), r;
};
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
var __metadata = (this && this.__metadata) || function (k, v) {
    if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(k, v);
};
var __param = (this && this.__param) || function (paramIndex, decorator) {
    return function (target, key) { decorator(target, key, paramIndex); }
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
var WritingSessionsService_1;
Object.defineProperty(exports, "__esModule", { value: true });
exports.WritingSessionsService = void 0;
const common_1 = require("@nestjs/common");
const mongoose_1 = require("@nestjs/mongoose");
const config_1 = require("@nestjs/config");
const mongoose_2 = require("mongoose");
const crypto = __importStar(require("crypto"));
const openai_1 = __importDefault(require("openai"));
const writing_session_schema_1 = require("./writing-session.schema");
const assignment_schema_1 = require("../assignments/assignment.schema");
const analytics_service_1 = require("../analytics/analytics.service");
let WritingSessionsService = WritingSessionsService_1 = class WritingSessionsService {
    sessionModel;
    assignmentModel;
    configService;
    analyticsService;
    logger = new common_1.Logger(WritingSessionsService_1.name);
    constructor(sessionModel, assignmentModel, configService, analyticsService) {
        this.sessionModel = sessionModel;
        this.assignmentModel = assignmentModel;
        this.configService = configService;
        this.analyticsService = analyticsService;
    }
    countWords(text) {
        if (!text || !text.trim())
            return 0;
        return text.trim().split(/\s+/).length;
    }
    async createOrResume(dto, user) {
        if (!mongoose_2.Types.ObjectId.isValid(dto.assignmentId)) {
            throw new common_1.NotFoundException('Assignment not found');
        }
        const assignment = await this.assignmentModel.findOne({ _id: dto.assignmentId, deletedAt: null }).exec();
        if (!assignment)
            throw new common_1.NotFoundException('Assignment not found');
        if (user.role === 'student') {
            if (!user.classroomId || assignment.classroomId.toString() !== user.classroomId) {
                throw new common_1.ForbiddenException('You can only start writing sessions for your own classroom.');
            }
            if (user.teacherId && assignment.teacherId.toString() !== user.teacherId) {
                throw new common_1.ForbiddenException('Access denied.');
            }
        }
        const existing = await this.sessionModel
            .findOne({
            assignmentId: new mongoose_2.Types.ObjectId(dto.assignmentId),
            studentId: new mongoose_2.Types.ObjectId(user.userId),
            deletedAt: null,
        })
            .exec();
        if (existing) {
            return { ...existing.toObject(), id: existing._id.toString() };
        }
        const session = new this.sessionModel({
            assignmentId: new mongoose_2.Types.ObjectId(dto.assignmentId),
            studentId: new mongoose_2.Types.ObjectId(user.userId),
            status: 'draft',
            currentText: '',
            ocrText: '',
            rawInkData: [],
            revisionHistory: [
                {
                    timestamp: Date.now(),
                    action: 'text_updated',
                    textSnapshot: '',
                    pauseDuration: 0,
                    strokeCount: 0,
                    note: 'Writing session started',
                },
            ],
            wordCount: 0,
        });
        const saved = await session.save();
        return { ...saved.toObject(), id: saved._id.toString() };
    }
    async findAll(user, assignmentId) {
        const filter = { deletedAt: null };
        if (assignmentId && mongoose_2.Types.ObjectId.isValid(assignmentId)) {
            filter.assignmentId = new mongoose_2.Types.ObjectId(assignmentId);
        }
        if (user.role === 'student') {
            filter.studentId = new mongoose_2.Types.ObjectId(user.userId);
        }
        else if (user.role === 'teacher') {
            const myAssignments = await this.assignmentModel
                .find({ teacherId: new mongoose_2.Types.ObjectId(user.userId), deletedAt: null })
                .select('_id')
                .exec();
            const ids = myAssignments.map((a) => a._id);
            if (!assignmentId) {
                filter.assignmentId = { $in: ids };
            }
        }
        const sessions = await this.sessionModel
            .find(filter)
            .populate('assignmentId', 'title subject language targetWordCount dueDate rubricCriteria instructions')
            .populate('studentId', 'pseudonymId name role email')
            .sort({ updatedAt: -1 })
            .exec();
        return sessions.map((s) => ({
            ...s.toObject(),
            id: s._id.toString(),
        }));
    }
    async findOne(id, user) {
        if (!mongoose_2.Types.ObjectId.isValid(id))
            throw new common_1.NotFoundException('Session not found');
        const session = await this.sessionModel
            .findOne({ _id: id, deletedAt: null })
            .populate('assignmentId', 'title subject language targetWordCount dueDate rubricCriteria instructions teacherId')
            .populate('studentId', 'pseudonymId name role email')
            .exec();
        if (!session)
            throw new common_1.NotFoundException('Writing session not found');
        const studentObjId = session.studentId?._id?.toString() || session.studentId?.toString();
        if (user.role === 'student' && studentObjId !== user.userId) {
            throw new common_1.ForbiddenException('You can only view your own writing session.');
        }
        return { ...session.toObject(), id: session._id.toString() };
    }
    async update(id, dto, user) {
        const session = await this.sessionModel.findOne({ _id: id, deletedAt: null }).exec();
        if (!session)
            throw new common_1.NotFoundException('Writing session not found');
        if (user.role === 'student' && session.studentId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('You can only edit your own writing session.');
        }
        if (dto.currentText !== undefined) {
            session.currentText = dto.currentText;
            session.wordCount = this.countWords(dto.currentText);
        }
        if (dto.ocrText !== undefined) {
            session.ocrText = dto.ocrText;
        }
        if (dto.rawInkData !== undefined) {
            session.rawInkData = dto.rawInkData;
        }
        if (dto.newRevisions && dto.newRevisions.length > 0) {
            session.revisionHistory.push(...dto.newRevisions);
            if (session.revisionHistory.length > 500) {
                session.revisionHistory = session.revisionHistory.slice(-500);
            }
        }
        if (dto.totalPauseMs !== undefined) {
            session.totalPauseMs = dto.totalPauseMs;
        }
        if (dto.deletionCount !== undefined) {
            session.deletionCount = dto.deletionCount;
        }
        const wasSubmitted = session.status === 'submitted';
        if (dto.status === 'submitted' && !wasSubmitted) {
            session.status = 'submitted';
            session.submittedAt = new Date();
            session.revisionHistory.push({
                timestamp: Date.now(),
                action: 'submitted',
                textSnapshot: session.currentText,
                pauseDuration: 0,
                strokeCount: session.rawInkData.length,
                note: 'Essay submitted for review',
            });
        }
        const saved = await session.save();
        if (dto.status === 'submitted' && !wasSubmitted) {
            await this.analyticsService.analyzeSubmittedSession(saved.studentId.toString(), saved.currentText || saved.ocrText);
        }
        return {
            ...saved.toObject(),
            id: saved._id.toString(),
            savedAt: new Date().toISOString(),
        };
    }
    async remove(id, user) {
        const session = await this.sessionModel.findOne({ _id: id, deletedAt: null }).exec();
        if (!session)
            throw new common_1.NotFoundException('Writing session not found');
        if (user.role === 'student' && session.studentId.toString() !== user.userId) {
            throw new common_1.ForbiddenException('You can only delete your own writing session.');
        }
        session.deletedAt = new Date();
        await session.save();
        return { message: 'Writing session deleted (soft delete).', id };
    }
    async convertInkToText(id, dto, user) {
        await this.findOne(id, user);
        const strokeCount = dto.strokes?.length || 0;
        if (strokeCount === 0 && !dto.imageBase64) {
            throw new common_1.BadRequestException('No handwriting strokes found on the canvas.');
        }
        const appKey = this.configService.get('myscript.appKey');
        const hmacKey = this.configService.get('myscript.hmacKey');
        const apiUrl = this.configService.get('myscript.apiUrl');
        const lang = dto.language === 'German' ? 'German' : 'English';
        let lastError = '';
        if (appKey && hmacKey && strokeCount > 0) {
            try {
                const myscriptLang = lang === 'German' ? 'de_DE' : 'en_US';
                const payload = JSON.stringify({
                    contentType: 'Text',
                    configuration: { lang: myscriptLang },
                    strokeGroups: [
                        {
                            strokes: dto.strokes.map((s) => ({
                                x: (s.points || []).map((p) => p.x),
                                y: (s.points || []).map((p) => p.y),
                                t: (s.points || []).map((p) => p.t || Date.now()),
                                p: (s.points || []).map((p) => p.pressure || 0.5),
                            })),
                        },
                    ],
                });
                const hmac = crypto.createHmac('sha512', appKey + hmacKey).update(payload).digest('hex');
                const response = await fetch(apiUrl, {
                    method: 'POST',
                    headers: {
                        'Content-Type': 'application/json',
                        Accept: 'text/plain, application/json',
                        applicationKey: appKey,
                        hmac,
                    },
                    body: payload,
                });
                if (response.ok) {
                    const converted = (await response.text()).trim();
                    if (converted) {
                        return {
                            provider: 'myscript-iink',
                            text: converted,
                            strokeCount,
                        };
                    }
                }
                else {
                    const errText = await response.text();
                    lastError = `MyScript OCR failed (${response.status}): ${errText}`;
                    this.logger.warn(lastError);
                }
            }
            catch (err) {
                lastError = `MyScript OCR error: ${err?.message || err}`;
                this.logger.warn(lastError);
            }
        }
        const openAiKey = this.configService.get('openai.apiKey');
        const openAiBaseUrl = this.configService.get('openai.baseUrl');
        const openAiModel = this.configService.get('openai.model') || 'gpt-6-luna';
        if (openAiKey && dto.imageBase64) {
            try {
                const client = new openai_1.default({
                    apiKey: openAiKey,
                    baseURL: (openAiBaseUrl || 'https://api.openai.com/v1').replace(/\/$/, ''),
                });
                const prompt = `Transcribe ONLY the exact handwritten ${lang} text visible in this image. Return plain text only with no commentary, no quotes, and no markdown formatting. If nothing is legible, return an empty string.`;
                let transcribed = '';
                if (openAiModel.includes('gpt-6') || openAiModel.includes('luna')) {
                    const resp = await client.responses.create({
                        model: openAiModel,
                        input: [
                            {
                                role: 'user',
                                content: [
                                    { type: 'input_text', text: prompt },
                                    { type: 'input_image', image_url: dto.imageBase64, detail: 'high' },
                                ],
                            },
                        ],
                        store: false,
                    });
                    transcribed = (resp.output_text || '').trim();
                }
                else {
                    const completion = await client.chat.completions.create({
                        model: openAiModel,
                        messages: [
                            {
                                role: 'user',
                                content: [
                                    { type: 'text', text: prompt },
                                    { type: 'image_url', image_url: { url: dto.imageBase64 } },
                                ],
                            },
                        ],
                    });
                    transcribed = (completion.choices?.[0]?.message?.content || '').trim();
                }
                if (transcribed) {
                    return {
                        provider: 'openai-vision',
                        text: transcribed,
                        strokeCount,
                    };
                }
                lastError = 'No legible handwriting could be recognized from the canvas.';
            }
            catch (err) {
                lastError = `OpenAI Vision OCR failed: ${err?.message || err}`;
                this.logger.error(lastError);
            }
        }
        throw new common_1.BadRequestException(lastError || 'Handwriting recognition failed. Please write more clearly and try again.');
    }
};
exports.WritingSessionsService = WritingSessionsService;
exports.WritingSessionsService = WritingSessionsService = WritingSessionsService_1 = __decorate([
    (0, common_1.Injectable)(),
    __param(0, (0, mongoose_1.InjectModel)(writing_session_schema_1.WritingSession.name)),
    __param(1, (0, mongoose_1.InjectModel)(assignment_schema_1.Assignment.name)),
    __metadata("design:paramtypes", [mongoose_2.Model,
        mongoose_2.Model,
        config_1.ConfigService,
        analytics_service_1.AnalyticsService])
], WritingSessionsService);
//# sourceMappingURL=writing-sessions.service.js.map