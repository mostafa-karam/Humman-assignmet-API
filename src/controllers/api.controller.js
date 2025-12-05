exports.getApiKeyData = (req, res) => {
    res.json({
        message: 'Success! Authenticated via API Key',
        authMethod: req.authMethod,
        data: { resource: 'API Key protected data' }
    });
};

exports.getJwtData = (req, res) => {
    res.json({
        message: 'Success! Authenticated via JWT',
        authMethod: req.authMethod,
        user: req.user,
        data: { resource: 'JWT protected data' }
    });
};

exports.getOauthData = (req, res) => {
    res.json({
        message: 'Success! Authenticated via OAuth',
        authMethod: req.authMethod,
        user: req.user,
        data: { resource: 'OAuth protected data' }
    });
};

exports.getPublicData = (req, res) => {
    res.json({
        message: 'This is a public endpoint',
        data: { info: 'No authentication required' }
    });
};