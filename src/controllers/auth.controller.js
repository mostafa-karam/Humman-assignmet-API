const jwt = require('jsonwebtoken');
const { users } = require('../models/data');
const config = require('../config/config');

exports.login = (req, res) => {
    const { username, password } = req.body;

    if (!username || !password) {
        return res.status(400).json({ error: 'Username and password required' });
    }

    const user = users.get(username);
    if (!user || user.password !== password) {
        return res.status(401).json({ error: 'Invalid credentials' });
    }

    const token = jwt.sign(
        { username, iat: Math.floor(Date.now() / 1000) },
        config.jwt.secret,
        { expiresIn: config.jwt.expiresIn }
    );

    res.json({
        token,
        expiresIn: 3600,
        tokenType: 'Bearer'
    });
};