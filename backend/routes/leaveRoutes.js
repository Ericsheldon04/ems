const express = require('express');
const router = express.Router();
const {
    applyLeave,
    getAllLeaves,
    getLeavesByEmployee,
    updateLeaveStatus,
    getPendingLeavesCount,
    deleteLeave
} = require('../controllers/leaveController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Apply for leave
router.post('/', applyLeave);

// Get all leaves
router.get('/', getAllLeaves);

// Get pending leaves count
router.get('/pending/count', getPendingLeavesCount);

// Get leaves by employee
router.get('/employee/:employee_id', getLeavesByEmployee);

// Admin only routes
router.put('/:id/status', adminMiddleware, updateLeaveStatus);
router.delete('/:id', adminMiddleware, deleteLeave);

module.exports = router;
