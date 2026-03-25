const express = require('express');
const router = express.Router();
const { authMiddleware } = require('../middleware/auth');
const { createLog, getLogs } = require('../controllers/workLogController');

router.use(authMiddleware);

router.post('/', createLog);
router.get('/', getLogs);

module.exports = router;
