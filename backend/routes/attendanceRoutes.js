const express = require('express');
const router = express.Router();
const {
    markAttendance,
    getAttendanceByEmployee,
    getTodayAttendance,
    getMonthlyAttendance,
    getAttendanceByDate,
    getAttendanceByEmployeeAndDate,
    deleteAttendance,
    punchIn,
    punchOut,
    getMyPunchStatus
} = require('../controllers/attendanceController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// ── Punch In / Out (Staff) ──
router.post('/punch-in', punchIn);
router.post('/punch-out', punchOut);
router.get('/my-status', getMyPunchStatus);

// Mark attendance (admin use)
router.post('/', markAttendance);

// Get today's attendance summary
router.get('/today', getTodayAttendance);

// Get monthly attendance summary
router.get('/monthly', getMonthlyAttendance);

// Get attendance by date
router.get('/date/:date', getAttendanceByDate);

// Get attendance by employee and specific date
router.get('/employee/:employee_id/date/:date', getAttendanceByEmployeeAndDate);

// Get attendance by employee
router.get('/employee/:employee_id', getAttendanceByEmployee);

// Delete attendance record (Admin only)
router.delete('/:id', adminMiddleware, deleteAttendance);

module.exports = router;
