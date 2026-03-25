# 🚀 SQLite Quick Setup Guide

## ✅ Much Easier Setup - No MySQL Required!

This project now uses **SQLite** instead of MySQL, which means:
- ✅ No database server installation needed
- ✅ No database configuration required
- ✅ Database file is created automatically
- ✅ Perfect for development and small deployments

## 📋 Setup Steps

### 1. Install Backend Dependencies

```bash
cd backend
npm install
```

### 2. Initialize Database

```bash
npm run init-db
```

This will:
- Create `employee_management.db` file
- Create all tables (users, employees, attendance, salaries, leaves)
- Insert admin user (email: admin@company.com, password: admin123)
- Insert 5 sample employees
- Create indexes for performance

### 3. Start Backend Server

```bash
npm run dev
```

You should see:
```
✅ Database connected successfully
🚀 Server running on: http://localhost:5000
```

### 4. Setup Frontend

Open a new terminal:

```bash
cd frontend
npm install
npm start
```

Browser will open at `http://localhost:3000`

### 5. Login

Use these credentials:
- **Email**: admin@company.com
- **Password**: admin123

## 🎉 That's It!

No MySQL installation, no database configuration - just run and go!

## 📁 Database Location

The SQLite database file is located at:
```
backend/database/employee_management.db
```

You can:
- View it with SQLite Browser
- Back it up by copying the file
- Reset it by deleting and running `npm run init-db` again

## 🔄 Reset Database

If you want to start fresh:

```bash
cd backend
# Delete the database file (Windows)
del database\employee_management.db

# Or on Mac/Linux
# rm database/employee_management.db

# Recreate it
npm run init-db
```

## 🛠️ Available Commands

```bash
# Backend
npm install          # Install dependencies
npm run init-db      # Initialize database
npm run dev          # Start development server
npm start            # Start production server

# Frontend
npm install          # Install dependencies
npm start            # Start development server
npm run build        # Build for production
```

## 📊 What's Included

After initialization, you'll have:
- ✅ 1 Admin user
- ✅ 5 Sample employees
- ✅ All tables created
- ✅ Indexes for performance
- ✅ Foreign key constraints enabled

## 🎯 Next Steps

1. Start the backend server
2. Start the frontend app
3. Login with admin credentials
4. Explore the dashboard
5. Add/edit employees
6. Test all features!

## 💡 Benefits of SQLite

- **Zero Configuration**: No server setup required
- **Portable**: Single file database
- **Fast**: Great for development
- **Reliable**: ACID compliant
- **Easy Backup**: Just copy the .db file

---

**Happy Coding! 🎉**
