const User = require('../models/User');
const Employee = require('../models/Employee');

// Get all users (admin only)
exports.getAllUsers = async (req, res) => {
    try {
        const users = await User.find()
            .populate('employee_id', 'name role status')
            .sort({ createdAt: -1 });

        const mappedData = users.map(u => ({
            ...u._doc,
            id: u._id,
            employee_name: u.employee_id ? u.employee_id.name : null,
            employee_role: u.employee_id ? u.employee_id.role : null,
            employee_status: u.employee_id ? u.employee_id.status : null
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get all users error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Delete a user by ID (admin only)
exports.deleteUser = async (req, res) => {
    try {
        const { id } = req.params;

        if (id.toString() === req.user.id.toString()) {
            return res.status(400).json({
                success: false,
                message: 'You cannot delete your own account'
            });
        }

        const user = await User.findById(id);
        if (!user) {
            return res.status(404).json({
                success: false,
                message: 'User not found'
            });
        }

        if (user.role === 'admin' && user.username === 'admin') {
            return res.status(400).json({
                success: false,
                message: 'Cannot delete the main admin account'
            });
        }

        await User.findByIdAndDelete(id);

        res.json({
            success: true,
            message: `User "${user.username}" deleted successfully`
        });
    } catch (error) {
        console.error('Delete user error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
