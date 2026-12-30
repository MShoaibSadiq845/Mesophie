"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.default = () => ({
    port: parseInt(process.env.PORT || '4000', 10),
    mongodbUri: process.env.MONGODB_URI || 'mongodb://localhost:27017/mesophia',
    euRegion: process.env.EU_REGION || 'eu-central-1',
    frontendUrl: process.env.FRONTEND_URL || 'http://localhost:3000',
    jwtSecret: process.env.JWT_SECRET || 'mesophia-dev-secret-change-in-production',
    jwtExpiresIn: process.env.JWT_EXPIRES_IN || '7d',
    cookieSecure: process.env.COOKIE_SECURE === 'true',
    openai: {
        apiKey: process.env.OPENAI_API_KEY || '',
        baseUrl: process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1',
        model: process.env.OPENAI_MODEL || 'gpt-4o-mini',
    },
    myscript: {
        appKey: process.env.MYSCRIPT_APP_KEY || '',
        hmacKey: process.env.MYSCRIPT_HMAC_KEY || '',
        apiUrl: process.env.MYSCRIPT_API_URL || 'https://cloud.myscript.com/api/v4.0/iink/batch',
    },
    google: {
        clientId: process.env.GOOGLE_CLIENT_ID || '',
        clientSecret: process.env.GOOGLE_CLIENT_SECRET || '',
        callbackUrl: process.env.GOOGLE_CALLBACK_URL ||
            `http://localhost:${process.env.PORT || 5000}/api/auth/google/callback`,
    },
});
//# sourceMappingURL=app.config.js.map