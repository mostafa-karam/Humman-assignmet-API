const express = require('express');
const router = express.Router();
const oauthController = require('../controllers/oauth.controller');

router.get('/authorize', oauthController.authorize);
router.post('/token', oauthController.token);

module.exports = router;