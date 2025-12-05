// In-memory storage
const users = new Map([
    ['user1', { password: 'password123', apiKey: 'api_key_12345' }],
    ['user2', { password: 'password456', apiKey: 'api_key_67890' }]
]);

const validApiKeys = new Set(['api_key_12345', 'api_key_67890']);

const oauthClients = new Map([
    ['client_123', {
        secret: 'secret_123',
        redirectUri: 'http://localhost:3000/callback'
    }]
]);

const authorizationCodes = new Map();
const accessTokens = new Map();

module.exports = {
    users,
    validApiKeys,
    oauthClients,
    authorizationCodes,
    accessTokens
};