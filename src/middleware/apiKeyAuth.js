const { validApiKeys } = require('../models/data');

function apiKeyAuth(req, res, next) {
    const apiKey = req.headers['x-api-key'];

    if (!apiKey) {
        return res.status(401).json({ error: 'API key missing' });
    }

    if (!validApiKeys.has(apiKey)) {
        return res.status(403).json({ error: 'Invalid API key' });
    }

    req.authMethod = 'API_KEY';
    next();
}

module.exports = apiKeyAuth;