const WorkLog = require('../models/WorkLog');
const Employee = require('../models/Employee');

exports.createLog = async (req, res) => {
    try {
        const { date, description, hours, employee_id: body_employee_id } = req.body;

        let target_employee_id = req.user.employee_id;

        if (req.user.role === 'admin' && body_employee_id) {
            target_employee_id = body_employee_id;
        }

        if (!target_employee_id) {
            return res.status(400).json({
                success: false,
                message: req.user.role === 'admin'
                    ? 'Please select an employee'
                    : 'Employee profile not found for this user'
            });
        }

        if (!date || !description) {
            return res.status(400).json({ success: false, message: 'Date and description are required' });
        }

        const log = await WorkLog.create({
            employee_id: target_employee_id,
            date,
            description,
            hours: hours || 0
        });

        res.status(201).json({ success: true, message: 'Work log saved successfully', data: { ...log._doc, id: log._id } });
    } catch (error) {
        console.error('Create work log error:', error);
        res.status(500).json({ success: false, message: 'Server error: ' + error.message });
    }
};

exports.getLogs = async (req, res) => {
    try {
        const { date, employee_id, start_date, end_date } = req.query;
        const query = {};

        if (req.user.role !== 'admin') {
            if (!req.user.employee_id) {
                return res.status(400).json({ success: false, message: 'Employee ID not found for user' });
            }
            query.employee_id = req.user.employee_id;
        } else if (employee_id) {
            query.employee_id = employee_id;
        }

        if (date) query.date = date;
        if (start_date && end_date) {
            query.date = { $gte: start_date, $lte: end_date };
        }

        const logs = await WorkLog.find(query)
            .populate('employee_id', 'name photo_url')
            .sort({ date: -1, createdAt: -1 });

        const mappedData = logs.map(l => ({
            ...l._doc,
            id: l._id,
            employee_name: l.employee_id ? l.employee_id.name : 'Unknown',
            photo_url: l.employee_id ? l.employee_id.photo_url : null
        }));

        res.json({ success: true, data: mappedData });
    } catch (error) {
        console.error('Get work logs error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
