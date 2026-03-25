const Attendance = require('../models/Attendance');
const Employee = require('../models/Employee');

// Helper: current IST datetime string
const nowIST = () => {
    const now = new Date();
    // Format as "HH:MM:SS" in IST
    return now.toLocaleTimeString('en-IN', {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit', minute: '2-digit', second: '2-digit', hour12: false
    });
};

// Helper: today's date in IST (YYYY-MM-DD)
const todayIST = () => {
    const now = new Date();
    return now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // en-CA gives YYYY-MM-DD
};

// Helper: calculate work_hours between two "HH:MM:SS" strings
const calcHours = (punchIn, punchOut) => {
    if (!punchIn || !punchOut) return 0;
    const [h1, m1, s1] = punchIn.split(':').map(Number);
    const [h2, m2, s2] = punchOut.split(':').map(Number);
    const totalSec = (h2 * 3600 + m2 * 60 + s2) - (h1 * 3600 + m1 * 60 + s1);
    return Math.max(0, totalSec / 3600);
};

// Helper: determine status from work_hours
const statusFromHours = () => 'present';

// Cutoff: employees who haven't punched in by this IST hour are marked absent
const ABSENT_CUTOFF_HOUR = 18; // 6:00 PM IST

// Helper: current IST hour (0-23)
const currentISTHour = () => {
    return parseInt(new Date().toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }), 10);
};

// IP Whitelist helper
const isIpAllowed = (req) => {
    const allowedRaw = process.env.ALLOWED_OFFICE_IP || '*';
    if (allowedRaw.trim() === '*') return true;

    const rawIp = req.headers['x-forwarded-for']?.split(',')[0]?.trim()
        || req.socket?.remoteAddress
        || req.ip
        || '';
    const clientIp = rawIp.replace(/^::ffff:/, '');

    if (clientIp === '::1' || clientIp === '127.0.0.1') return true;

    const rules = allowedRaw.split(',').map(r => r.trim());
    return rules.some(rule => {
        if (rule.endsWith('.')) {
            return clientIp.startsWith(rule);
        }
        return clientIp === rule;
    });
};

// Mark attendance (Admin/Manual)
exports.markAttendance = async (req, res) => {
    try {
        let { employee_id, date, status, remarks } = req.body;

        if (req.user.role === 'staff') {
            if (!req.user.employee_id) {
                return res.status(403).json({
                    success: false,
                    message: 'Your account is not linked to an employee record. Please contact admin.'
                });
            }
            employee_id = req.user.employee_id;
        }

        if (!employee_id || !date || !status) {
            return res.status(400).json({
                success: false,
                message: 'Please provide employee_id, date, and status'
            });
        }

        const employee = await Employee.findById(employee_id);
        if (!employee) {
            return res.status(404).json({
                success: false,
                message: 'Employee not found'
            });
        }

        const existing = await Attendance.findOne({ employee_id, date });

        if (existing) {
            existing.status = status;
            existing.remarks = remarks;
            await existing.save();

            return res.json({
                success: true,
                message: 'Attendance updated successfully'
            });
        }

        await Attendance.create({
            employee_id, date, status, remarks
        });

        res.status(201).json({
            success: true,
            message: 'Attendance marked successfully'
        });
    } catch (error) {
        console.error('Mark attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get attendance by employee
exports.getAttendanceByEmployee = async (req, res) => {
    try {
        const { employee_id } = req.params;
        const { month } = req.query; // Format: YYYY-MM

        if (req.user.role === 'staff' && req.user.employee_id.toString() !== employee_id.toString()) {
            return res.status(403).json({
                success: false,
                message: 'Access denied'
            });
        }

        const query = { employee_id };
        if (month) {
            query.date = { $regex: `^${month}` };
        }

        const attendance = await Attendance.find(query)
            .populate('employee_id', 'name')
            .sort({ date: -1 });

        const mappedData = attendance.map(a => ({
            ...a._doc,
            id: a._id,
            employee_name: a.employee_id ? a.employee_id.name : 'Unknown'
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get today's attendance records
exports.getTodayAttendance = async (req, res) => {
    try {
        const today = todayIST();

        const records = await Attendance.find({ date: today })
            .populate('employee_id', 'name photo_url role')
            .sort({ 'employee_id.name': 1 });

        const mappedData = records.map(r => ({
            ...r._doc,
            id: r._id,
            name: r.employee_id ? r.employee_id.name : 'Unknown',
            photo_url: r.employee_id ? r.employee_id.photo_url : null,
            role: r.employee_id ? r.employee_id.role : null
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get today attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get monthly attendance summary
exports.getMonthlyAttendance = async (req, res) => {
    try {
        const { month } = req.query; // Format: YYYY-MM

        if (!month) {
            return res.status(400).json({
                success: false,
                message: 'Please provide month in YYYY-MM format'
            });
        }

        const employees = await Employee.find({ status: 'active' });
        const summaries = [];

        for (const emp of employees) {
            const records = await Attendance.find({
                employee_id: emp._id,
                date: { $regex: `^${month}` }
            });

            let present = 0, absent = 0, halfDay = 0, leave = 0;
            records.forEach(r => {
                if (r.status === 'present') present++;
                else if (r.status === 'absent') absent++;
                else if (r.status === 'half-day') halfDay += 0.5;
                else if (r.status === 'leave') leave++;
            });

            summaries.push({
                id: emp._id,
                name: emp.name,
                photo_url: emp.photo_url,
                total_days: records.length,
                present_days: present,
                absent_days: absent,
                half_days: halfDay,
                leave_days: leave
            });
        }

        res.json({
            success: true,
            data: summaries
        });
    } catch (error) {
        console.error('Get monthly attendance error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get attendance by date
exports.getAttendanceByDate = async (req, res) => {
    try {
        const { date } = req.params;

        const attendance = await Attendance.find({ date })
            .populate('employee_id', 'name photo_url role')
            .sort({ 'employee_id.name': 1 });

        const mappedData = attendance.map(a => ({
            ...a._doc,
            id: a._id,
            name: a.employee_id ? a.employee_id.name : 'Unknown',
            photo_url: a.employee_id ? a.employee_id.photo_url : null,
            role: a.employee_id ? a.employee_id.role : null
        }));

        res.json({
            success: true,
            data: mappedData
        });
    } catch (error) {
        console.error('Get attendance by date error:', error);
        res.status(500).json({
            success: false,
            message: 'Server error'
        });
    }
};

// Get attendance by employee and date
exports.getAttendanceByEmployeeAndDate = async (req, res) => {
    try {
        const { employee_id, date } = req.params;

        const record = await Attendance.findOne({ employee_id, date });

        res.json({ success: true, data: record ? { ...record._doc, id: record._id } : null });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Delete attendance record
exports.deleteAttendance = async (req, res) => {
    try {
        const { id } = req.params;

        const result = await Attendance.findByIdAndDelete(id);
        if (!result) {
            return res.status(404).json({ success: false, message: 'Attendance record not found' });
        }

        res.json({ success: true, message: 'Attendance record deleted successfully' });
    } catch (error) {
        console.error('Delete attendance error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Punch In
exports.punchIn = async (req, res) => {
    try {
        const employee_id = req.user.employee_id;
        if (!employee_id) {
            return res.status(403).json({ success: false, message: 'Account not linked to an employee record. Contact admin.' });
        }

        if (!isIpAllowed(req)) {
            const rawIp = (req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || req.ip || '').replace(/^::ffff:/, '');
            return res.status(403).json({
                success: false,
                message: 'Punch-in is only allowed from the office WiFi network.',
                ip: rawIp
            });
        }

        const date = todayIST();
        const punchInTime = nowIST();

        if (currentISTHour() >= ABSENT_CUTOFF_HOUR) {
            const already = await Attendance.findOne({ employee_id, date });
            if (!already) {
                await Attendance.create({
                    employee_id, date, status: 'absent',
                    remarks: 'Auto-marked absent: did not punch in before 6:00 PM'
                });
            }
            return res.status(403).json({
                success: false,
                message: 'Punch-in is not allowed after 6:00 PM. You have been marked as Absent.'
            });
        }

        const existing = await Attendance.findOne({ employee_id, date });
        if (existing) {
            return res.status(400).json({
                success: false,
                message: existing.punch_out ? 'Already completed attendance.' : 'Already punched in.',
                data: existing
            });
        }

        const record = await Attendance.create({
            employee_id, date, status: 'present',
            punch_in: punchInTime, work_hours: 0
        });

        res.status(201).json({
            success: true,
            message: `Punched in at ${punchInTime}`,
            data: { ...record._doc, id: record._id }
        });
    } catch (error) {
        console.error('Punch in error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Punch Out
exports.punchOut = async (req, res) => {
    try {
        const employee_id = req.user.employee_id;
        if (!employee_id) {
            return res.status(403).json({ success: false, message: 'Account not linked to an employee record.' });
        }

        if (!isIpAllowed(req)) {
            const rawIp = (req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.socket?.remoteAddress || req.ip || '').replace(/^::ffff:/, '');
            return res.status(403).json({
                success: false,
                message: 'Punch-out is only allowed from the office WiFi network.',
                ip: rawIp
            });
        }

        const date = todayIST();
        const punchOutTime = nowIST();

        const existing = await Attendance.findOne({ employee_id, date });
        if (!existing || !existing.punch_in) {
            return res.status(400).json({ success: false, message: 'You have not punched in yet today.' });
        }

        if (existing.punch_out) {
            return res.status(400).json({ success: false, message: 'Already punched out today.', data: existing });
        }

        const workHours = calcHours(existing.punch_in, punchOutTime);
        const status = statusFromHours(workHours);

        existing.punch_out = punchOutTime;
        existing.work_hours = workHours;
        existing.status = status;
        await existing.save();

        res.json({
            success: true,
            message: `Punched out at ${punchOutTime}. Total: ${workHours.toFixed(2)}h`,
            data: { ...existing._doc, id: existing._id }
        });
    } catch (error) {
        console.error('Punch out error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Get My Punch Status
exports.getMyPunchStatus = async (req, res) => {
    try {
        const employee_id = req.user.employee_id;
        if (!employee_id) return res.json({ success: true, data: null });

        const date = todayIST();
        const record = await Attendance.findOne({ employee_id, date });

        res.json({ success: true, data: record ? { ...record._doc, id: record._id } : null });
    } catch (error) {
        res.status(500).json({ success: false, message: 'Server error' });
    }
};

// Auto-Mark Absent
exports.autoMarkAbsent = async () => {
    try {
        const date = todayIST();
        console.log(`\n⏰ Running auto-absent for ${date}...`);

        const employees = await Employee.find({ status: 'active' });
        let markedCount = 0;

        for (const emp of employees) {
            const existing = await Attendance.findOne({ employee_id: emp._id, date });
            if (!existing) {
                await Attendance.create({
                    employee_id: emp._id, date, status: 'absent',
                    remarks: 'Auto-marked absent: did not punch in before 4:00 PM'
                });
                markedCount++;
            }
        }
        console.log(`✅ Auto-absent done: ${markedCount} marked.`);
    } catch (error) {
        console.error('❌ Auto-absent error:', error);
    }
};
