const jwt = require('jsonwebtoken');
const config = require('../config/config');

function jwtAuth(req, res, next) {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'JWT token missing' });
    }

    const token = authHeader.substring(7);

    try {
        const decoded = jwt.verify(token, config.jwt.secret);
        req.user = decoded;
        req.authMethod = 'JWT';
        next();
    } catch (err) {
        return res.status(403).json({ error: 'Invalid or expired JWT token' });
    }
}

module.exports = jwtAuth;