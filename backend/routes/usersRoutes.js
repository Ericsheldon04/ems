const express = require('express');
const router = express.Router();
const { authMiddleware, adminMiddleware } = require('../middleware/auth');
const { getAllUsers, deleteUser } = require('../controllers/usersController');

// All routes are admin-only
router.use(authMiddleware, adminMiddleware);

// GET  /api/users  - List all users
router.get('/', getAllUsers);

// DELETE /api/users/:id  - Delete a user
router.delete('/:id', deleteUser);

module.exports = router;
