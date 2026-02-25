const express = require('express');
const { improve, summarize, suggest } = require('../controllers/geminiController');
const { authenticate } = require('../middleware/auth');

const router = express.Router();

router.post('/improve', authenticate, improve);
router.post('/summarize', authenticate, summarize);
router.post('/suggest-tags', authenticate, suggest);

module.exports = router;
