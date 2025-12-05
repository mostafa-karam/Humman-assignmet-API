const { accessTokens } = require('../models/data');

function oauthAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'OAuth access token missing' });
    }

    const token = authHeader.substring(7);
    const tokenData = accessTokens.get(token);

    if (!tokenData || tokenData.expiresAt < Date.now()) {
        return res.status(403).json({ error: 'Invalid or expired OAuth token' });
    }

    req.user = tokenData.user;
    req.authMethod = 'OAUTH';
    next();
}

module.exports = oauthAuth;