const sqlite3 = require('sqlite3').verbose();
const mongoose = require('mongoose');
const path = require('path');
require('dotenv').config();

const Employee = require('../models/Employee');
const User = require('../models/User');
const Attendance = require('../models/Attendance');
const Salary = require('../models/Salary');
const Leave = require('../models/Leave');
const WorkLog = require('../models/WorkLog');

const dbPath = path.join(__dirname, 'employee_management.db');
const sqlite = new sqlite3.Database(dbPath);

const runSql = (query, params = []) => new Promise((res, rej) => {
    sqlite.all(query, params, (err, rows) => {
        if (err) rej(err);
        else res(rows);
    });
});

const migrate = async () => {
    try {
        console.log('🚀 Starting Data Migration: SQLite → MongoDB');
        await mongoose.connect(process.env.MONGODB_URI);
        console.log('✅ Connected to MongoDB');

        // Clear existing Mongo collections first to avoid duplicates
        await Employee.deleteMany({});
        await User.deleteMany({});
        await Attendance.deleteMany({});
        await Salary.deleteMany({});
        await Leave.deleteMany({});
        await WorkLog.deleteMany({});
        console.log('🧹 Cleaned existing MongoDB collections\n');

        const idMap = {
            employees: {}, // sqliteId -> mongoId
        };

        // 1. Migrate Employees
        console.log('👥 Migrating Employees...');
        const employees = await runSql('SELECT * FROM employees');
        for (const emp of employees) {
            const newEmp = await Employee.create({
                name: emp.name,
                email: emp.email,
                phone: emp.phone,
                photo_url: emp.photo_url,
                role: emp.role,
                salary: emp.salary,
                joining_date: emp.joining_date,
                status: emp.status || 'active',
                createdAt: emp.created_at || new Date(),
                updatedAt: emp.updated_at || new Date()
            });
            idMap.employees[emp.id] = newEmp._id;
        }
        console.log(`✅ Migrated ${employees.length} employees`);

        // 2. Migrate Users
        console.log('🔐 Migrating Users...');
        const users = await runSql('SELECT * FROM users');
        for (const user of users) {
            const employeeId = user.employee_id ? idMap.employees[user.employee_id] : null;
            await User.create({
                username: user.username,
                email: user.email,
                password: user.password,
                role: user.role,
                employee_id: employeeId,
                createdAt: user.created_at || new Date(),
                updatedAt: user.updated_at || new Date()
            });
        }
        console.log(`✅ Migrated ${users.length} users`);

        // 3. Migrate Attendance
        console.log('📅 Migrating Attendance...');
        const attendance = await runSql('SELECT * FROM attendance');
        for (const att of attendance) {
            if (idMap.employees[att.employee_id]) {
                await Attendance.create({
                    employee_id: idMap.employees[att.employee_id],
                    date: att.date,
                    status: att.status,
                    remarks: att.remarks,
                    punch_in: att.punch_in,
                    punch_out: att.punch_out,
                    work_hours: att.work_hours || 0,
                    createdAt: att.created_at || new Date()
                });
            }
        }
        console.log(`✅ Migrated ${attendance.length} attendance records`);

        // 4. Migrate Salaries
        console.log('💰 Migrating Salaries...');
        const salaries = await runSql('SELECT * FROM salaries');
        for (const sal of salaries) {
            if (idMap.employees[sal.employee_id]) {
                await Salary.create({
                    employee_id: idMap.employees[sal.employee_id],
                    month: sal.month,
                    basic_salary: sal.basic_salary,
                    allowances: sal.allowances,
                    deductions: sal.deductions,
                    net_salary: sal.net_salary,
                    payment_status: sal.payment_status,
                    payment_date: sal.payment_date,
                    createdAt: sal.created_at || new Date()
                });
            }
        }
        console.log(`✅ Migrated ${salaries.length} salary records`);

        // 5. Migrate Leaves
        console.log('📝 Migrating Leaves...');
        const leaves = await runSql('SELECT * FROM leaves');
        for (const leave of leaves) {
            if (idMap.employees[leave.employee_id]) {
                await Leave.create({
                    employee_id: idMap.employees[leave.employee_id],
                    leave_type: leave.leave_type,
                    start_date: leave.start_date,
                    end_date: leave.end_date,
                    reason: leave.reason,
                    status: leave.status,
                    admin_remarks: leave.admin_remarks,
                    createdAt: leave.applied_at || new Date()
                });
            }
        }
        console.log(`✅ Migrated ${leaves.length} leave records`);

        // 6. Migrate Work Logs
        console.log('🔨 Migrating Work Logs...');
        const workLogs = await runSql('SELECT * FROM work_logs');
        for (const log of workLogs) {
            if (idMap.employees[log.employee_id]) {
                await WorkLog.create({
                    employee_id: idMap.employees[log.employee_id],
                    date: log.date,
                    description: log.description,
                    hours: log.hours || 0,
                    createdAt: log.created_at || new Date()
                });
            }
        }
        console.log(`✅ Migrated ${workLogs.length} work logs`);

        console.log('\n✨ ALL DATA MIGRATED SUCCESSFULLY! ✨');
        process.exit(0);
    } catch (error) {
        console.error('\n❌ Migration failed:', error.message);
        process.exit(1);
    } finally {
        sqlite.close();
    }
};

migrate();
