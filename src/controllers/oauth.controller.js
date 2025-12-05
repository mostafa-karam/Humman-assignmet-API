const crypto = require('crypto');
const { oauthClients, authorizationCodes, accessTokens } = require('../models/data');
const config = require('../config/config');

exports.authorize = (req, res) => {
    const { client_id, redirect_uri, response_type, state } = req.query;

    if (response_type !== 'code') {
        return res.status(400).json({ error: 'Unsupported response_type' });
    }

    const client = oauthClients.get(client_id);
    if (!client || client.redirectUri !== redirect_uri) {
        return res.status(400).json({ error: 'Invalid client or redirect_uri' });
    }

    const code = crypto.randomBytes(32).toString('hex');
    authorizationCodes.set(code, {
        clientId: client_id,
        expiresAt: Date.now() + config.oauth.authCodeExpiry,
        user: 'user1'
    });

    const redirectUrl = `${redirect_uri}?code=${code}${state ? '&state=' + state : ''}`;
    res.json({
        message: 'In production, redirect to:',
        redirectUrl,
        code
    });
};

exports.token = (req, res) => {
    const { grant_type, code, client_id, client_secret, redirect_uri } = req.body;

    if (grant_type !== 'authorization_code') {
        return res.status(400).json({ error: 'Unsupported grant_type' });
    }

    const client = oauthClients.get(client_id);
    if (!client || client.secret !== client_secret || client.redirectUri !== redirect_uri) {
        return res.status(401).json({ error: 'Invalid client credentials' });
    }

    const authCode = authorizationCodes.get(code);
    if (!authCode || authCode.expiresAt < Date.now() || authCode.clientId !== client_id) {
        return res.status(400).json({ error: 'Invalid or expired authorization code' });
    }

    authorizationCodes.delete(code);

    const accessToken = crypto.randomBytes(32).toString('hex');
    accessTokens.set(accessToken, {
        user: authCode.user,
        clientId: client_id,
        expiresAt: Date.now() + config.oauth.accessTokenExpiry
    });

    res.json({
        access_token: accessToken,
        token_type: 'Bearer',
        expires_in: 3600
    });
};