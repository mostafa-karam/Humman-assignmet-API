const express = require('express');
const router = express.Router();
const apiController = require('../controllers/api.controller');
const apiKeyAuth = require('../middleware/apiKeyAuth');
const jwtAuth = require('../middleware/jwtAuth');
const oauthAuth = require('../middleware/oauthAuth');

router.get('/apikey/data', apiKeyAuth, apiController.getApiKeyData);
router.get('/jwt/data', jwtAuth, apiController.getJwtData);
router.get('/oauth/data', oauthAuth, apiController.getOauthData);
router.get('/public', apiController.getPublicData);

module.exports = router;