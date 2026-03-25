const Employee = require('../models/Employee');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const bcrypt = require('bcryptjs');

// Get all employees with pagination and search
exports.getAllEmployees = async (req, res) => {
    try {
        const { page = 1, limit = 10, search = '' } = req.query;
        const pageNum = parseInt(page);
        const limitNum = parseInt(limit);
        const skip = (pageNum - 1) * limitNum;

        const query = {};
        if (search) {
            query.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
                { role: { $regex: search, $options: 'i' } }
            ];
        }

        const total = await Employee.countDocuments(query);
        const employees = await Employee.find(query)
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limitNum);

        // Map _id to id for frontend compatibility
        const mappedEmployees = employees.map(emp => ({
            ...emp._doc,
            id: emp._id
        }));

        res.json({
            success: true,
            data: mappedEmployees,
            pagination: {
                total,
                page: pageNum,
                limit: limitNum,
                totalPages: Math.ceil(total / limitNum)
            }
        });
    } catch (error) {
        console.error('Get employees error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get single employee
exports.getEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const employee = await Employee.findById(id);

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            data: { ...employee._doc, id: employee._id }
        });
    } catch (error) {
        console.error('Get employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Create new employee
exports.createEmployee = async (req, res) => {
    try {
        const { name, email, phone, photo_url, role, salary, joining_date } = req.body;

        if (!name || !email || !joining_date) {
            return res.status(400).json({
                success: false,
                message: 'Please provide name, email, and joining date'
            });
        }

        const existing = await Employee.findOne({ email });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: 'Employee with this email already exists'
            });
        }

        const employee = await Employee.create({
            name, email, phone, photo_url, role, salary: salary || 0, joining_date
        });

        res.status(201).json({
            success: true,
            message: 'Employee created successfully',
            data: { ...employee._doc, id: employee._id }
        });
    } catch (error) {
        console.error('Create employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Create employee with user account
exports.createEmployeeWithAccount = async (req, res) => {
    try {
        const { name, email, phone, photo_url, role, salary, joining_date, username, password } = req.body;

        if (!name || !email || !joining_date || !username || !password) {
            return res.status(400).json({
                success: false,
                message: 'Please provide all required fields'
            });
        }

        const existingEmployee = await Employee.findOne({ email });
        if (existingEmployee) {
            return res.status(400).json({
                success: false,
                message: 'Employee with this email already exists'
            });
        }

        const existingUser = await User.findOne({ username });
        if (existingUser) {
            return res.status(400).json({
                success: false,
                message: 'Username already taken'
            });
        }

        const employee = await Employee.create({
            name, email, phone, photo_url, role, salary: salary || 0, joining_date
        });

        const salt = await bcrypt.genSalt(10);
        const hashedPassword = await bcrypt.hash(password, salt);

        await User.create({
            username,
            email,
            password: hashedPassword,
            role: 'staff',
            employee_id: employee._id
        });

        res.status(201).json({
            success: true,
            message: 'Employee and user account created successfully',
            data: {
                id: employee._id,
                name,
                email,
                username
            }
        });
    } catch (error) {
        console.error('Create employee with account error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Update employee
exports.updateEmployee = async (req, res) => {
    try {
        const { id } = req.params;
        const { name, email, phone, photo_url, role, salary, status } = req.body;

        const employee = await Employee.findByIdAndUpdate(
            id,
            { name, email, phone, photo_url, role, salary, status },
            { new: true, runValidators: true }
        );

        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        res.json({
            success: true,
            message: 'Employee updated successfully',
            data: { ...employee._doc, id: employee._id }
        });
    } catch (error) {
        console.error('Update employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Delete employee
exports.deleteEmployee = async (req, res) => {
    try {
        const { id } = req.params;

        const employee = await Employee.findById(id);
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        // Delete associated user
        await User.deleteOne({ employee_id: id });
        
        // Delete the employee
        await Employee.findByIdAndDelete(id);

        res.json({
            success: true,
            message: 'Employee and their login account deleted successfully'
        });
    } catch (error) {
        console.error('Delete employee error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get employee count
exports.getEmployeeCount = async (req, res) => {
    try {
        const count = await Employee.countDocuments({ status: "active" });
        res.json({
            success: true,
            count
        });
    } catch (error) {
        console.error('Get employee count error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};
