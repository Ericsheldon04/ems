const AssetAssignment = require('../models/AssetAssignment');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');

// Assign asset to employee
exports.assignAsset = async (req, res) => {
    try {
        const { employee_id, product_id, assigned_quantity, condition, notes } = req.body;

        // Verify product exists and has enough stock
        const product = await Product.findById(product_id);
        if (!product) {
            return res.status(404).json({ success: false, message: 'Product not found' });
        }

        if (product.quantity < assigned_quantity) {
            return res.status(400).json({ success: false, message: 'Insufficient stock' });
        }

        // Create assignment record
        const assignment = await AssetAssignment.create({
            employee_id,
            product_id,
            assigned_quantity,
            condition,
            notes
        });

        // Reduce stock level
        const previousQuantity = product.quantity;
        product.quantity -= assigned_quantity;
        await product.save();

        // Create stock history record
        await StockHistory.create({
            product_id,
            change_type: 'OUT',
            quantity_changed: assigned_quantity,
            previous_quantity: previousQuantity,
            new_quantity: product.quantity,
            reason: `Assigned to employee ${employee_id}`
        });

        res.status(201).json({ success: true, data: assignment });
    } catch (error) {
        console.error('Error assigning asset:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Return asset from employee
exports.returnAsset = async (req, res) => {
    try {
        const { id } = req.params;
        const { condition, notes } = req.body;

        const assignment = await AssetAssignment.findById(id);
        if (!assignment || assignment.status === 'RETURNED') {
            return res.status(404).json({ success: false, message: 'Active assignment not found' });
        }

        // Update assignment record
        assignment.status = 'RETURNED';
        assignment.returned_at = Date.now();
        if (condition) assignment.condition = condition;
        if (notes) assignment.notes = `${assignment.notes || ''} | Return Note: ${notes}`;
        await assignment.save();

        // Add back to stock
        const product = await Product.findById(assignment.product_id);
        if (product) {
            const previousQuantity = product.quantity;
            product.quantity += assignment.assigned_quantity;
            await product.save();

            // Create stock history record
            await StockHistory.create({
                product_id: product._id,
                change_type: 'IN',
                quantity_changed: assignment.assigned_quantity,
                previous_quantity: previousQuantity,
                new_quantity: product.quantity,
                reason: `Returned from asset assignment ${id}`
            });
        }

        res.status(200).json({ success: true, message: 'Asset returned successfully' });
    } catch (error) {
        console.error('Error returning asset:', error);
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get assets for specific employee
exports.getEmployeeAssets = async (req, res) => {
    try {
        const { employeeId } = req.params;
        const assets = await AssetAssignment.find({ employee_id: employeeId })
            .populate('product_id', 'name category image')
            .sort('-createdAt');
        
        res.status(200).json({ success: true, data: assets });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};

// Get all assignments with history
exports.getAllAssignments = async (req, res) => {
    try {
        const assignments = await AssetAssignment.find()
            .populate('employee_id', 'name email department')
            .populate('product_id', 'name category price')
            .sort('-createdAt');
        
        res.status(200).json({ success: true, data: assignments });
    } catch (error) {
        res.status(500).json({ success: false, message: error.message });
    }
};
