const express = require('express');
const router = express.Router();
const uploadController = require('../controllers/uploadController');

// Route for file upload
router.post('/', uploadController.uploadFile);

module.exports = router;
