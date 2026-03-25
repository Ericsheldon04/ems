const sqlite3 = require('sqlite3').verbose();
const bcrypt = require('bcryptjs');
const path = require('path');

const dbPath = path.join(__dirname, 'employee_management.db');
const db = new sqlite3.Database(dbPath);

console.log('🔧 Initializing SQLite database...\n');

db.serialize(async () => {
    // Enable foreign keys
    db.run('PRAGMA foreign_keys = ON');

    // Drop existing tables if they exist
    db.run('DROP TABLE IF EXISTS leaves');
    db.run('DROP TABLE IF EXISTS salaries');
    db.run('DROP TABLE IF EXISTS attendance');
    db.run('DROP TABLE IF EXISTS employees');
    db.run('DROP TABLE IF EXISTS users');

    // Create Users Table (with employee_id link)
    db.run(`
        CREATE TABLE users (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            username TEXT UNIQUE NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password TEXT NOT NULL,
            role TEXT DEFAULT 'staff' CHECK(role IN ('admin', 'staff')),
            employee_id INTEGER,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Error creating users table:', err);
        else console.log('✅ Created users table');
    });

    // Create Employees Table
    db.run(`
        CREATE TABLE employees (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            name TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            phone TEXT,
            photo_url TEXT,
            role TEXT,
            salary REAL DEFAULT 0.00,
            joining_date DATE NOT NULL,
            status TEXT DEFAULT 'active' CHECK(status IN ('active', 'inactive')),
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP
        )
    `, (err) => {
        if (err) console.error('Error creating employees table:', err);
        else console.log('✅ Created employees table');
    });

    // Create Attendance Table
    db.run(`
        CREATE TABLE attendance (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            date DATE NOT NULL,
            status TEXT NOT NULL CHECK(status IN ('present', 'absent', 'half-day', 'leave')),
            remarks TEXT,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
            UNIQUE(employee_id, date)
        )
    `, (err) => {
        if (err) console.error('Error creating attendance table:', err);
        else console.log('✅ Created attendance table');
    });

    // Create Salaries Table
    db.run(`
        CREATE TABLE salaries (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            month TEXT NOT NULL,
            basic_salary REAL NOT NULL,
            allowances REAL DEFAULT 0.00,
            deductions REAL DEFAULT 0.00,
            net_salary REAL NOT NULL,
            payment_status TEXT DEFAULT 'unpaid' CHECK(payment_status IN ('paid', 'unpaid', 'pending')),
            payment_date DATE,
            created_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE,
            UNIQUE(employee_id, month)
        )
    `, (err) => {
        if (err) console.error('Error creating salaries table:', err);
        else console.log('✅ Created salaries table');
    });

    // Create Leaves Table
    db.run(`
        CREATE TABLE leaves (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            employee_id INTEGER NOT NULL,
            leave_type TEXT NOT NULL CHECK(leave_type IN ('sick', 'casual', 'vacation', 'emergency')),
            start_date DATE NOT NULL,
            end_date DATE NOT NULL,
            reason TEXT,
            status TEXT DEFAULT 'pending' CHECK(status IN ('pending', 'approved', 'rejected')),
            admin_remarks TEXT,
            applied_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            updated_at DATETIME DEFAULT CURRENT_TIMESTAMP,
            FOREIGN KEY (employee_id) REFERENCES employees(id) ON DELETE CASCADE
        )
    `, (err) => {
        if (err) console.error('Error creating leaves table:', err);
        else console.log('✅ Created leaves table');
    });

    // Wait a bit for tables to be created
    setTimeout(async () => {
        console.log('\n📝 Inserting sample data...\n');

        // Insert admin user (no employee_id for admin)
        const hashedPassword = await bcrypt.hash('admin123', 10);
        db.run(
            'INSERT INTO users (username, email, password, role, employee_id) VALUES (?, ?, ?, ?, ?)',
            ['admin', 'admin@company.com', hashedPassword, 'admin', null],
            (err) => {
                if (err) console.error('Error inserting admin user:', err);
                else console.log('✅ Created admin user (email: admin@company.com, password: admin123)');
            }
        );

        // Insert sample employees - COMMENTED OUT FOR CLEAN START
        // const employees = [
        //     ['John Doe', 'john.doe@company.com', '+1234567890', 'https://i.pravatar.cc/150?u=1', 'Software Engineer', 85000, '2022-01-15'],
        //     ['Jane Smith', 'jane.smith@company.com', '+1234567891', 'https://i.pravatar.cc/150?u=2', 'Project Manager', 95000, '2022-06-20'],
        //     ['Mike Johnson', 'mike.johnson@company.com', '+1234567892', 'https://i.pravatar.cc/150?u=3', 'UI/UX Designer', 65000, '2023-03-10'],
        //     ['Sarah Williams', 'sarah.williams@company.com', '+1234567893', 'https://i.pravatar.cc/150?u=4', 'HR Manager', 70000, '2022-11-05'],
        //     ['David Brown', 'david.brown@company.com', '+1234567894', 'https://i.pravatar.cc/150?u=5', 'DevOps Engineer', 80000, '2023-02-28']
        // ];

        // for (const emp of employees) {
        //     await runAsync(
        //         'INSERT INTO employees (name, email, phone, photo_url, role, salary, joining_date) VALUES (?, ?, ?, ?, ?, ?, ?)',
        //         emp
        //     );
        // }

        console.log('✅ Database reset with Admin user only');

        // Create indexes
        setTimeout(() => {
            console.log('\n🔍 Creating indexes...\n');

            db.run('CREATE INDEX idx_employee_status ON employees(status)');
            db.run('CREATE INDEX idx_attendance_date ON attendance(date)');
            db.run('CREATE INDEX idx_attendance_employee ON attendance(employee_id)');
            db.run('CREATE INDEX idx_salary_month ON salaries(month)');
            db.run('CREATE INDEX idx_leave_status ON leaves(status)');
            db.run('CREATE INDEX idx_user_employee ON users(employee_id)', (err) => {
                if (!err) {
                    console.log('✅ Created indexes\n');
                    console.log('═══════════════════════════════════════════════════════');
                    console.log('🎉 Database initialization complete!');
                    console.log('═══════════════════════════════════════════════════════');
                    console.log('\n📊 Database Summary:');
                    console.log('   • 5 tables created');
                    console.log('   • 1 admin user added');
                    console.log('   • 5 sample employees added');
                    console.log('   • 6 indexes created');
                    console.log('\n🔐 Login Credentials:');
                    console.log('   Email: admin@company.com');
                    console.log('   Password: admin123');
                    console.log('\n✨ You can now start the server with: npm run dev\n');

                    db.close();
                }
            });
        }, 1000);
    }, 500);
});
