const Leave = require('../models/Leave');
const Employee = require('../models/Employee');

// Apply for leave
exports.applyLeave = async (req, res) => {
    try {
        const { employee_id, leave_type, start_date, end_date, reason } = req.body;

        if (!employee_id || !leave_type || !start_date || !end_date) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const leave = await Leave.create({
            employee_id, leave_type, start_date, end_date, reason
        });

        res.status(201).json({
            success: true,
            message: 'Leave application submitted successfully',
            data: { ...leave._doc, id: leave._id }
        });
    } catch (error) {
        console.error('Apply leave error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
};

// Get all leaves
exports.getAllLeaves = async (req, res) => {
    try {
        const { status, employee_id } = req.query;
        const query = {};

        if (status) query.status = status;
        if (employee_id) query.employee_id = employee_id;

        const leaves = await Leave.find(query)
            .populate('employee_id', 'name photo_url role')
            .sort({ createdAt: -1 });

        const mappedData = leaves.map(l => ({
            ...l._doc,
            id: l._id,
            employee_name: l.employee_id ? l.employee_id.name : 'Unknown',
            photo_url: l.employee_id ? l.employee_id.photo_url : null,
            role: l.employee_id ? l.employee_id.role : null,
            applied_at: l.createdAt
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get leaves error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get leaves by employee
exports.getLeavesByEmployee = async (req, res) => {
    try {
        const { employee_id } = req.params;

        const leaves = await Leave.find({ employee_id })
            .populate('employee_id', 'name')
            .sort({ createdAt: -1 });

        const mappedData = leaves.map(l => ({
            ...l._doc,
            id: l._id,
            employee_name: l.employee_id ? l.employee_id.name : 'Unknown',
            applied_at: l.createdAt
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get employee leaves error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Update leave status
exports.updateLeaveStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { status, admin_remarks } = req.body;

        if (!status || !['approved', 'rejected'].includes(status)) {
            return res.status(400).json({
                success: false,
                message: 'Please provide valid status'
            });
        }

        const leave = await Leave.findByIdAndUpdate(
            id,
            { status, admin_remarks },
            { new: true }
        );

        if (!leave) {
            return res.status(404).json({
                success: false,
                message: 'Leave application not found'
            });
        }

        res.json({
            success: true,
            message: `Leave ${status} successfully`
        });
    } catch (error) {
        console.error('Update leave status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get pending leaves count
exports.getPendingLeavesCount = async (req, res) => {
    try {
        const count = await Leave.countDocuments({ status: "pending" });
        res.json({
            success: true,
            count
        });
    } catch (error) {
        console.error('Get pending leaves count error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Delete leave
exports.deleteLeave = async (req, res) => {
    try {
        const { id } = req.params;
        await Leave.findByIdAndDelete(id);
        res.json({
            success: true,
            message: 'Leave deleted successfully'
        });
    } catch (error) {
        console.error('Delete leave error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
