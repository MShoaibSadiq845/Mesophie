declare const _default: () => {
    port: number;
    mongodbUri: string;
    euRegion: string;
    frontendUrl: string;
    jwtSecret: string;
    jwtExpiresIn: string;
    cookieSecure: boolean;
    openai: {
        apiKey: string;
        baseUrl: string;
        model: string;
    };
    myscript: {
        appKey: string;
        hmacKey: string;
        apiUrl: string;
    };
    google: {
        clientId: string;
        clientSecret: string;
        callbackUrl: string;
    };
};
export default _default;
