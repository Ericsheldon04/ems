const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');

// Add new product
exports.addProduct = async (req, res) => {
    try {
        const { name, quantity, price, category, supplier } = req.body;

        if (!name || !quantity || !price || !category) {
            return res.status(400).json({ success: false, message: 'Please provide all required fields' });
        }

        const product = await Product.create({ name, quantity, price, category, supplier });

        // Record Initial Stock
        await StockHistory.create({
            product_id: product._id,
            change_type: 'INITIAL',
            quantity_changed: quantity,
            previous_quantity: 0,
            new_quantity: quantity,
            reason: 'Product created'
        });

        res.status(201).json({ success: true, data: product });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all products
exports.getProducts = async (req, res) => {
    try {
        const products = await Product.find().sort({ createdAt: -1 });
        const mappedProducts = products.map(p => ({
            ...p._doc,
            id: p._id
        }));
        res.json({ success: true, data: mappedProducts });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Update product
exports.updateProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, quantity, price, category, supplier, reason } = req.body;

        const product = await Product.findById(id);
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

        const oldQuantity = product.quantity;
        const newQuantity = quantity !== undefined ? quantity : oldQuantity;

        if (newQuantity !== oldQuantity) {
            await StockHistory.create({
                product_id: product._id,
                change_type: newQuantity > oldQuantity ? 'IN' : 'OUT',
                quantity_changed: Math.abs(newQuantity - oldQuantity),
                previous_quantity: oldQuantity,
                new_quantity: newQuantity,
                reason: reason || 'Manual update'
            });
        }

        const updatedProduct = await Product.findByIdAndUpdate(
            id,
            { name, quantity: newQuantity, price, category, supplier },
            { new: true, runValidators: true }
        );

        res.json({ success: true, data: updatedProduct });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Delete product
exports.deleteProduct = async (req, res) => {
    try {
        const { id } = req.params;
        const product = await Product.findByIdAndDelete(id);
        
        if (!product) return res.status(404).json({ success: false, message: 'Product not found' });

        res.json({ success: true, message: 'Product deleted successfully' });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get Stock History
exports.getStockHistory = async (req, res) => {
    try {
        const history = await StockHistory.find()
            .populate('product_id', 'name')
            .sort({ createdAt: -1 })
            .limit(100);
        
        const mappedData = history.map(h => ({
            ...h._doc,
            id: h._id,
            product_name: h.product_id ? h.product_id.name : 'Unknown'
        }));

        res.json({ success: true, data: mappedData });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
