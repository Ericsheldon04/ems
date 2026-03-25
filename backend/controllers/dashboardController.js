const Employee = require('../models/Employee');
const Attendance = require('../models/Attendance');
const Leave = require('../models/Leave');
const Salary = require('../models/Salary');
const Product = require('../models/Product');
const StockHistory = require('../models/StockHistory');

// Get dashboard statistics
exports.getDashboardStats = async (req, res) => {
    try {
        const today = new Date().toISOString().split('T')[0];
        const currentMonth = new Date().toISOString().slice(0, 7); // YYYY-MM

        const last7Days = Array.from({ length: 7 }, (_, i) => {
            const date = new Date(Date.now() - (6 - i) * 24 * 60 * 60 * 1000);
            return date.toISOString().split('T')[0];
        });

        // Get total employees
        const totalEmployees = await Employee.countDocuments({ status: "active" });

        // Get today's attendance summary
        const attendanceTodayRes = await Attendance.find({ date: today });
        const attendanceSummary = {
            total: attendanceTodayRes.length,
            present: attendanceTodayRes.filter(r => r.status === 'present').length,
            absent: attendanceTodayRes.filter(r => r.status === 'absent').length
        };

        // Attendance trends (last 7 days)
        const attendanceTrends = await Attendance.find({
            date: { $in: last7Days }
        });
        
        const attendTrendsMap = last7Days.reduce((acc, date) => {
            acc[date] = { date, present: 0, absent: 0 };
            return acc;
        }, {});

        attendanceTrends.forEach(r => {
            if (attendTrendsMap[r.date]) {
                if (r.status === 'present') attendTrendsMap[r.date].present++;
                else if (r.status === 'absent') attendTrendsMap[r.date].absent++;
            }
        });

        // Pending leaves count
        const pendingLeaves = await Leave.countDocuments({ status: "pending" });
        const leaveDistribution = await Leave.aggregate([
            { $group: { _id: "$status", value: { $sum: 1 } } }
        ]);

        // Salary overview
        const salaries = await Salary.find({ month: currentMonth });
        const salarySummary = {
            total: salaries.reduce((acc, curr) => acc + curr.net_salary, 0),
            paid: salaries.filter(s => s.payment_status === 'paid').reduce((acc, curr) => acc + curr.net_salary, 0),
            unpaid: salaries.filter(s => s.payment_status === 'unpaid').reduce((acc, curr) => acc + curr.net_salary, 0)
        };

        // Stock stats
        const products = await Product.find({});
        const stockHistory = await StockHistory.find({
            createdAt: { $gte: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000) }
        }).sort('createdAt');

        const trends = stockHistory.reduce((acc, curr) => {
            const date = curr.createdAt.toISOString().split('T')[0];
            if (!acc[date]) acc[date] = { date, in: 0, out: 0 };
            if (curr.change_type === 'IN') acc[date].in += curr.quantity_changed;
            if (curr.change_type === 'OUT') acc[date].out += curr.quantity_changed;
            return acc;
        }, {});

        const categoryDist = products.reduce((acc, curr) => {
            acc[curr.category] = (acc[curr.category] || 0) + 1;
            return acc;
        }, {});

        res.json({
            success: true,
            data: {
                ems: {
                    totalEmployees,
                    attendance: attendanceSummary,
                    attendanceTrend: Object.values(attendTrendsMap),
                    pendingLeaves,
                    leaveDistribution: leaveDistribution.map(l => ({ name: l._id.toUpperCase(), value: l.value })),
                    salary: salarySummary
                },
                stock: {
                    totalProducts: products.length,
                    lowStock: products.filter(p => p.quantity > 0 && p.quantity < 5).length,
                    criticalStock: products.filter(p => p.quantity === 0).length,
                    totalValue: products.reduce((acc, curr) => acc + (curr.quantity * curr.price), 0),
                    categoryDistribution: Object.entries(categoryDist).map(([name, value]) => ({ name, value })),
                    trends: Object.values(trends)
                }
            }
        });
    } catch (error) {
        console.error('Get dashboard stats error:', error);
        res.status(500).json({ success: false, message: 'Server error' });
    }
};
