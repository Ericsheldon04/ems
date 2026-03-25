const express = require('express');
const router = express.Router();
const {
    createSalary,
    getSalaryByEmployee,
    getMonthlySalaryOverview,
    getSalariesByMonth,
    updatePaymentStatus,
    deleteSalary
} = require('../controllers/salaryController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Get monthly salary overview
router.get('/overview', getMonthlySalaryOverview);

// Get salaries by month
router.get('/month/:month', getSalariesByMonth);

// Get salary by employee
router.get('/employee/:employee_id', getSalaryByEmployee);

// Admin only routes
router.post('/', adminMiddleware, createSalary);
router.put('/:id/payment', adminMiddleware, updatePaymentStatus);
router.delete('/:id', adminMiddleware, deleteSalary);

module.exports = router;
