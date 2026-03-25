const path = require('path');
const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB } = require('./config/database');

// Import routes
const authRoutes = require('./routes/authRoutes');
const employeeRoutes = require('./routes/employeeRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const salaryRoutes = require('./routes/salaryRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const uploadRoutes = require('./routes/uploadRoutes');
const workLogRoutes = require('./routes/workLogRoutes');
const usersRoutes = require('./routes/usersRoutes');
const productRoutes = require('./routes/productRoutes');
const assetAssignmentRoutes = require('./routes/assetAssignmentRoutes');


const app = express();

// Middleware
app.use(cors({
    origin: [
        process.env.CLIENT_URL || 'http://localhost:3000',
        'https://ems-three-black.vercel.app'
    ],
    credentials: true
}));
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve uploads statically
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/employees', employeeRoutes);
app.use('/api/attendance', attendanceRoutes);
app.use('/api/salaries', salaryRoutes);
app.use('/api/leaves', leaveRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/upload', uploadRoutes);
app.use('/api/work-logs', workLogRoutes);
app.use('/api/users', usersRoutes);
app.use('/api/products', productRoutes);
app.use('/api/assets', assetAssignmentRoutes);


// Health check route
app.get('/api/health', (req, res) => {
    res.json({
        success: true,
        message: 'Server is running',
        timestamp: new Date().toISOString()
    });
});

// 404 handler
app.use((req, res) => {
    res.status(404).json({
        success: false,
        message: 'Route not found'
    });
});

// Error handler
app.use((err, req, res, next) => {
    console.error('Error:', err);
    res.status(err.status || 500).json({
        success: false,
        message: err.message || 'Internal server error'
    });
});

const PORT = process.env.PORT || 5000;

// Start server
const startServer = async () => {
    try {
        // Connect to MongoDB
        const dbConnected = await connectDB();

        if (!dbConnected) {
            console.error('⚠️  Failed to connect to MongoDB. Please check your connection string.');
            process.exit(1);
        }

        // ── Daily 4 PM auto-absent scheduler ──
        const { autoMarkAbsent } = require('./controllers/attendanceController');
        let lastAbsentDate = ''; // track which date we already ran for
        setInterval(() => {
            const now = new Date();
            const istHour = parseInt(now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', hour: 'numeric', hour12: false }), 10);
            const istMinute = parseInt(now.toLocaleString('en-IN', { timeZone: 'Asia/Kolkata', minute: 'numeric' }), 10);
            const todayKey = now.toLocaleDateString('en-CA', { timeZone: 'Asia/Kolkata' }); // YYYY-MM-DD

            // Fire at 18:00–18:01 IST, once per day
            if (istHour === 18 && istMinute === 0 && lastAbsentDate !== todayKey) {
                lastAbsentDate = todayKey;
                autoMarkAbsent();
            }
        }, 60 * 1000); // check every minute
        console.log('📅 Auto-absent scheduler: active (fires at 4:00 PM IST daily)');

        app.listen(PORT, () => {
            console.log('');
            console.log('═══════════════════════════════════════════════════════');
            console.log('🚀 Employee Management System API (MongoDB Version)');
            console.log('═══════════════════════════════════════════════════════');
            console.log(`📡 Server running on: http://localhost:${PORT}`);
            console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
            console.log(`✅ Database: Connected to MongoDB`);
            console.log('═══════════════════════════════════════════════════════');
            console.log('');
        });
    } catch (error) {
        console.error('Failed to start server:', error);
        process.exit(1);
    }
};

startServer();
