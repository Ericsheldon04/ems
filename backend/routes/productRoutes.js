const express = require('express');
const router = express.Router();
const { addProduct, getProducts, updateProduct, deleteProduct, getStockHistory } = require('../controllers/productController');
const { authMiddleware, adminMiddleware } = require('../middleware/auth');

router.post('/', authMiddleware, adminMiddleware, addProduct);
router.get('/', authMiddleware, getProducts);
router.put('/:id', authMiddleware, adminMiddleware, updateProduct);
router.delete('/:id', authMiddleware, adminMiddleware, deleteProduct);
router.get('/history', authMiddleware, getStockHistory);

module.exports = router;
