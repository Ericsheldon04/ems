const express = require('express');
const router = express.Router();
const {
    getAllEmployees,
    getEmployee,
    createEmployee,
    createEmployeeWithAccount,
    updateEmployee,
    deleteEmployee,
    getEmployeeCount
} = require('../controllers/employeeController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

// All routes require authentication
router.use(authMiddleware);

// Get all employees (with pagination and search)
router.get('/', getAllEmployees);

// Get employee count
router.get('/count', getEmployeeCount);

// Get single employee
router.get('/:id', getEmployee);

// Admin only routes
router.post('/', adminMiddleware, createEmployee);
router.post('/with-account', adminMiddleware, createEmployeeWithAccount);
router.put('/:id', adminMiddleware, updateEmployee);
router.delete('/:id', adminMiddleware, deleteEmployee);

module.exports = router;
