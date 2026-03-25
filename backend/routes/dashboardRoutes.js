const express = require('express');
const router = express.Router();
const { getDashboardStats } = require('../controllers/dashboardController');
const { authMiddleware } = require('../middleware/auth');

// Get dashboard statistics
router.get('/stats', authMiddleware, getDashboardStats);

module.exports = router;
