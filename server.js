const express = require('express');
const jwt = require('jsonwebtoken');
const crypto = require('crypto');
const path = require('path');

const app = express();
app.use(express.json());

// Serve static files
app.use(express.static('public'));

const JWT_SECRET = 'your-secret-key';
const PORT = 3000;

// Data storage
const users = new Map([
    ['user1', { password: 'password123', apiKey: 'api_key_12345' }]
]);
const validApiKeys = new Set(['api_key_12345', 'api_key_67890']);
const oauthClients = new Map([
    ['client_123', { secret: 'secret_123', redirectUri: 'http://localhost:3000/callback' }]
]);
const authorizationCodes = new Map();
const accessTokens = new Map();

// Middleware
function apiKeyAuth(req, res, next) {
    const apiKey = req.headers['x-api-key'];
    if (!apiKey || !validApiKeys.has(apiKey)) {
        return res.status(403).json({ error: 'Invalid API key' });
    }
    req.authMethod = 'API_KEY';
    next();
}

function jwtAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'JWT token missing' });
    }
    try {
        const token = authHeader.substring(7);
        const decoded = jwt.verify(token, JWT_SECRET);
        req.user = decoded;
        req.authMethod = 'JWT';
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Invalid JWT token' });
    }
}

function oauthAuth(req, res, next) {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'OAuth token missing' });
    }
    const token = authHeader.substring(7);
    const tokenData = accessTokens.get(token);
    if (!tokenData || tokenData.expiresAt < Date.now()) {
        return res.status(403).json({ error: 'Invalid OAuth token' });
    }
    req.user = tokenData.user;
    req.authMethod = 'OAUTH';
    next();
}

// Routes
app.get('/test', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'test-gui.html'));
});

app.post('/auth/login', (req, res) => {
    const { username, password } = req.body;
    const user = users.get(username);
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ username }, JWT_SECRET, { expiresIn: '1h' });
    res.json({ token, expiresIn: 3600 });
});

app.get('/oauth/authorize', (req, res) => {
    const { client_id, redirect_uri, response_type } = req.query;
    if (response_type !== 'code') {
        return res.status(400).json({ error: 'Unsupported response_type' });
    }
    const client = oauthClients.get(client_id);
    if (!client || client.redirectUri !== redirect_uri) {
        return res.status(400).json({ error: 'Invalid client' });
    }
    const code = crypto.randomBytes(32).toString('hex');
    authorizationCodes.set(code, {
        clientId: client_id,
        expiresAt: Date.now() + 600000,
        user: 'user1'
    });
    res.json({ code, redirectUrl: `${redirect_uri}?code=${code}` });
});

app.post('/oauth/token', (req, res) => {
    const { grant_type, code, client_id, client_secret, redirect_uri } = req.body;
    if (grant_type !== 'authorization_code') {
        return res.status(400).json({ error: 'Unsupported grant_type' });
    }
    const client = oauthClients.get(client_id);
    if (!client || client.secret !== client_secret) {
        return res.status(401).json({ error: 'Invalid client' });
    }
    const authCode = authorizationCodes.get(code);
    if (!authCode || authCode.expiresAt < Date.now()) {
        return res.status(400).json({ error: 'Invalid code' });
    }
    authorizationCodes.delete(code);
    const accessToken = crypto.randomBytes(32).toString('hex');
    accessTokens.set(accessToken, {
        user: authCode.user,
        clientId: client_id,
        expiresAt: Date.now() + 3600000
    });
    res.json({ access_token: accessToken, token_type: 'Bearer', expires_in: 3600 });
});

app.get('/api/apikey/data', apiKeyAuth, (req, res) => {
    res.json({ message: 'Success! API Key auth', authMethod: req.authMethod });
});

app.get('/api/jwt/data', jwtAuth, (req, res) => {
    res.json({ message: 'Success! JWT auth', authMethod: req.authMethod, user: req.user });
});

app.get('/api/oauth/data', oauthAuth, (req, res) => {
    res.json({ message: 'Success! OAuth auth', authMethod: req.authMethod, user: req.user });
});

app.get('/api/public', (req, res) => {
    res.json({ message: 'Public endpoint', data: 'No auth required' });
});

app.get('/health', (req, res) => {
    res.json({ status: 'OK' });
});

app.listen(PORT, () => {
    console.log(`🚀 Server running on http://localhost:3000`);
    console.log(`📍 Test GUI: http://localhost:3000/test`);
});