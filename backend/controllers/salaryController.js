const Salary = require('../models/Salary');
const Employee = require('../models/Employee');

// Create salary record
exports.createSalary = async (req, res) => {
    try {
        const { employee_id, month, basic_salary, allowances, deductions } = req.body;

        if (!employee_id || !month || !basic_salary) {
            return res.status(400).json({
                success: false,
                message: 'Please provide employee_id, month, and basic_salary'
            });
        }

        const net_salary = parseFloat(basic_salary) + parseFloat(allowances || 0) - parseFloat(deductions || 0);

        const existing = await Salary.findOne({ employee_id, month });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'Salary record already exists for this month'
            });
        }

        const salary = await Salary.create({
            employee_id, month, basic_salary, allowances: allowances || 0,
            deductions: deductions || 0, net_salary
        });

        res.status(201).json({
            success: true,
            message: 'Salary record created successfully',
            data: { ...salary._doc, id: salary._id }
        });
    } catch (error) {
        console.error('Create salary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error: ' + error.message
        });
    }
};

// Get salary by employee
exports.getSalaryByEmployee = async (req, res) => {
    try {
        const { employee_id } = req.params;

        const salaries = await Salary.find({ employee_id })
            .populate('employee_id', 'name')
            .sort({ month: -1 });

        const mappedData = salaries.map(s => ({
            ...s._doc,
            id: s._id,
            employee_name: s.employee_id ? s.employee_id.name : 'Unknown'
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get salary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get monthly salary overview
exports.getMonthlySalaryOverview = async (req, res) => {
    try {
        const { month } = req.query;

        if (!month) {
            return res.status(400).json({
                success: false,
                message: 'Please provide month in YYYY-MM format'
            });
        }

        const salaries = await Salary.find({ month });

        const overview = {
            total_employees: salaries.length,
            total_salary: salaries.reduce((acc, curr) => acc + curr.net_salary, 0),
            paid_amount: salaries.filter(s => s.payment_status === 'paid').reduce((acc, curr) => acc + curr.net_salary, 0),
            unpaid_amount: salaries.filter(s => s.payment_status === 'unpaid').reduce((acc, curr) => acc + curr.net_salary, 0),
            pending_amount: salaries.filter(s => s.payment_status === 'pending').reduce((acc, curr) => acc + curr.net_salary, 0)
        };

        res.json({
            success: true,
            data: overview
        });
    } catch (error) {
        console.error('Get monthly salary overview error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get all salaries for a month
exports.getSalariesByMonth = async (req, res) => {
    try {
        const { month } = req.params;

        const salaries = await Salary.find({ month })
            .populate('employee_id', 'name photo_url role')
            .sort({ 'employee_id.name': 1 });

        const mappedData = salaries.map(s => ({
            ...s._doc,
            id: s._id,
            name: s.employee_id ? s.employee_id.name : 'Unknown',
            photo_url: s.employee_id ? s.employee_id.photo_url : null,
            role: s.employee_id ? s.employee_id.role : null
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get salaries by month error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Update salary payment status
exports.updatePaymentStatus = async (req, res) => {
    try {
        const { id } = req.params;
        const { payment_status, payment_date } = req.body;

        if (!payment_status) {
            return res.status(400).json({
                success: false,
                message: 'Please provide payment_status'
            });
        }

        const salary = await Salary.findByIdAndUpdate(
            id,
            { payment_status, payment_date: payment_date || null },
            { new: true }
        );

        if (!salary) {
            return res.status(404).json({
                success: false,
                message: 'Salary record not found'
            });
        }

        res.json({
            success: true,
            message: 'Payment status updated successfully'
        });
    } catch (error) {
        console.error('Update payment status error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Delete salary record
exports.deleteSalary = async (req, res) => {
    try {
        const { id } = req.params;
        await Salary.findByIdAndDelete(id);
        res.json({
            success: true,
            message: 'Salary record deleted successfully'
        });
    } catch (error) {
        console.error('Delete salary error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
