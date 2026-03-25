const express = require('express');
const router = express.Router();
const assetAssignmentController = require('../controllers/assetAssignmentController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.use(authMiddleware);

// Get all assignments (Admin only)
router.get('/', adminMiddleware, assetAssignmentController.getAllAssignments);

// Get assets for employee
router.get('/employee/:employeeId', assetAssignmentController.getEmployeeAssets);

// Assign asset (Admin only)
router.post('/assign', adminMiddleware, assetAssignmentController.assignAsset);

// Return asset (Admin only)
router.put('/return/:id', adminMiddleware, assetAssignmentController.returnAsset);

module.exports = router;
