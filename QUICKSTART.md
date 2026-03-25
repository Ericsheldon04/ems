# Employee Management System - Quick Start

## Prerequisites Check

Before starting, ensure you have:
- ✅ Node.js installed (v14+)
- ✅ MySQL installed and running
- ✅ npm or yarn installed

## Quick Start Commands

### 1. Database Setup (First Time Only)

Open MySQL command line:
```bash
mysql -u root -p
```

Run these commands:
```sql
CREATE DATABASE employee_management;
EXIT;
```

Import the schema:
```bash
cd backend
mysql -u root -p employee_management < database/schema.sql
```

### 2. Backend Setup

```bash
# Navigate to backend
cd backend

# Install dependencies (first time only)
npm install

# Update .env file with your MySQL password
# Edit backend/.env and set DB_PASSWORD=your_mysql_password

# Start the server
npm run dev
```

**Expected Output:**
```
✅ Database connected successfully
🚀 Server running on: http://localhost:5000
```

### 3. Frontend Setup (New Terminal)

```bash
# Navigate to frontend
cd frontend

# Install dependencies (first time only)
npm install

# Start the app
npm start
```

**Expected Output:**
```
Compiled successfully!
You can now view frontend in the browser.
Local: http://localhost:3000
```

### 4. Login

Browser will open automatically at http://localhost:3000

**Use these credentials:**
- Email: `admin@company.com`
- Password: `admin123`

## What You Can Do

### As Admin:
1. ✅ View Dashboard with statistics
2. ✅ Add/Edit/Delete employees
3. ✅ Mark daily attendance
4. ✅ Process monthly salaries
5. ✅ Approve/Reject leave requests

### As Staff:
1. ✅ View dashboard
2. ✅ View employee list
3. ✅ Apply for leaves
4. ✅ View own attendance
5. ✅ View own salary

## Testing the Application

### Test Employee Management
1. Click "Employees" in sidebar
2. Click "Add Employee" button
3. Fill in the form and submit
4. Search for employees using the search box
5. Edit or delete employees

### Test Dashboard
1. View real-time statistics
2. Check today's attendance
3. See pending leave requests
4. Monitor monthly salary

## Common Issues & Solutions

### Issue: Database connection failed
**Solution:**
- Check if MySQL is running
- Verify DB_PASSWORD in backend/.env
- Ensure database exists: `SHOW DATABASES;`

### Issue: Port 5000 already in use
**Solution:**
- Change PORT in backend/.env to 5001
- Restart backend server

### Issue: Port 3000 already in use
**Solution:**
- React will prompt to use port 3001
- Press 'Y' to continue

### Issue: Module not found
**Solution:**
```bash
# Delete node_modules and reinstall
rm -rf node_modules package-lock.json
npm install
```

### Issue: CORS errors
**Solution:**
- Ensure backend is running on port 5000
- Check CLIENT_URL in backend/.env matches frontend URL

## File Structure Overview

```
employee-management/
├── backend/              # Node.js + Express API
│   ├── controllers/      # Business logic
│   ├── routes/          # API endpoints
│   ├── middleware/      # Auth & validation
│   ├── config/          # Database config
│   └── database/        # SQL schema
│
└── frontend/            # React.js app
    ├── src/
    │   ├── pages/       # Page components
    │   ├── components/  # Reusable components
    │   ├── context/     # Auth context
    │   └── utils/       # API client
    └── public/
```

## Next Steps

1. **Explore the Dashboard**
   - View statistics
   - Check attendance summary

2. **Manage Employees**
   - Add new employees
   - Update employee details
   - Search and filter

3. **Track Attendance**
   - Mark daily attendance
   - View attendance history

4. **Process Salaries**
   - Create salary records
   - Track payment status

5. **Handle Leaves**
   - Apply for leaves
   - Approve/reject requests

## Additional Resources

- 📖 **README.md** - Detailed documentation
- 📖 **SETUP.md** - Step-by-step setup guide
- 📖 **PROJECT_SUMMARY.md** - Complete feature list
- 📖 **backend/README.md** - Backend API docs
- 📖 **frontend/README.md** - Frontend docs

## Need Help?

Check the documentation files or review the code comments for detailed information.

---

**Happy Managing! 🎉**
