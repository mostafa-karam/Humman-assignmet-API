module.exports = {
    port: process.env.PORT || 3000,
    env: process.env.NODE_ENV || 'development',
    jwt: {
        secret: process.env.JWT_SECRET || 'default-secret-change-in-production',
        expiresIn: process.env.JWT_EXPIRES_IN || '1h'
    },
    oauth: {
        redirectUri: process.env.OAUTH_REDIRECT_URI || 'http://localhost:3000/callback',
        authCodeExpiry: 10 * 60 * 1000, // 10 minutes
        accessTokenExpiry: 60 * 60 * 1000 // 1 hour
    }
};