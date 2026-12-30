"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const core_1 = require("@nestjs/core");
const common_1 = require("@nestjs/common");
const cookie_parser_1 = __importDefault(require("cookie-parser"));
const express_1 = require("express");
const app_module_1 = require("./app.module");
async function bootstrap() {
    const app = await core_1.NestFactory.create(app_module_1.AppModule);
    app.setGlobalPrefix('api');
    app.use((0, express_1.json)({ limit: '5mb' }));
    app.use((0, express_1.urlencoded)({ extended: true, limit: '5mb' }));
    app.use((0, cookie_parser_1.default)());
    const normalizeOrigin = (url) => url.trim().replace(/\/+$/, '');
    const envOrigins = (process.env.FRONTEND_URL || '')
        .split(',')
        .map(normalizeOrigin)
        .filter(Boolean);
    const allowedOrigins = Array.from(new Set([
        'http://localhost:3000',
        'http://127.0.0.1:3000',
        'https://mesophia-web.vercel.app',
        ...envOrigins,
    ]));
    app.enableCors({
        origin: (origin, callback) => {
            if (!origin)
                return callback(null, true);
            const cleanOrigin = normalizeOrigin(origin);
            if (allowedOrigins.includes(cleanOrigin) ||
                /^https:\/\/mesophia-web.*\.vercel\.app$/.test(cleanOrigin) ||
                /^http:\/\/(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?$/.test(cleanOrigin)) {
                return callback(null, true);
            }
            return callback(new Error(`Origin ${origin} not allowed by CORS`), false);
        },
        credentials: true,
        methods: ['GET', 'POST', 'PUT', 'PATCH', 'DELETE', 'OPTIONS'],
        allowedHeaders: ['Content-Type', 'Authorization', 'X-Requested-With', 'Accept'],
        exposedHeaders: ['Set-Cookie'],
        preflightContinue: false,
        optionsSuccessStatus: 204,
    });
    app.useGlobalPipes(new common_1.ValidationPipe({
        whitelist: true,
        transform: true,
        forbidNonWhitelisted: false,
    }));
    const port = process.env.PORT ? parseInt(process.env.PORT, 10) : 5000;
    await app.listen(port, '0.0.0.0');
    console.log(`Mesophia API running on http://localhost:${port}/api (Region: ${process.env.EU_REGION || 'eu-central-1'})`);
}
bootstrap();
//# sourceMappingURL=main.js.map