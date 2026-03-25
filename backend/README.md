# Employee Management System - Backend API

A comprehensive REST API for managing employees, attendance, salaries, and leave requests built with Node.js, Express.js, and MySQL.

## 🚀 Features

- **Authentication & Authorization**
  - JWT-based authentication
  - Role-based access control (Admin/Staff)
  - Password hashing with bcrypt

- **Employee Management**
  - CRUD operations for employees
  - Search and pagination
  - Employee profiles with photos

- **Attendance Tracking**
  - Daily attendance marking
  - Monthly attendance reports
  - Attendance history

- **Salary Management**
  - Monthly salary records
  - Payment status tracking
  - Salary calculations with allowances and deductions

- **Leave Management**
  - Leave applications
  - Admin approval/rejection
  - Leave status tracking

- **Dashboard**
  - Real-time statistics
  - Today's attendance summary
  - Pending leave requests
  - Monthly salary overview

## 📋 Prerequisites

- Node.js (v14 or higher)
- MySQL (v5.7 or higher)
- npm or yarn

## 🛠️ Installation

1. **Install dependencies**
   ```bash
   cd backend
   npm install
   ```

2. **Configure environment variables**
   ```bash
   cp .env.example .env
   ```

   Edit `.env` and update with your configuration:
   ```env
   PORT=5000
   DB_HOST=localhost
   DB_USER=root
   DB_PASSWORD=your_password
   DB_NAME=employee_management
   JWT_SECRET=your_secret_key
   ```

3. **Setup database**
   
   Create the database and tables:
   ```bash
   mysql -u root -p < database/schema.sql
   ```

4. **Create default admin user**
   
   First, generate a hashed password:
   ```javascript
   const bcrypt = require('bcryptjs');
   const password = 'admin123';
   bcrypt.hash(password, 10).then(hash => console.log(hash));
   ```

   Then update the INSERT statement in `schema.sql` with the generated hash.

## 🏃 Running the Server

**Development mode:**
```bash
npm run dev
```

**Production mode:**
```bash
npm start
```

The server will start on `http://localhost:5000`

## 📚 API Endpoints

### Authentication
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user (protected)

### Dashboard
- `GET /api/dashboard/stats` - Get dashboard statistics (protected)

### Employees
- `GET /api/employees` - Get all employees (protected)
- `GET /api/employees/:id` - Get single employee (protected)
- `POST /api/employees` - Create employee (admin only)
- `PUT /api/employees/:id` - Update employee (admin only)
- `DELETE /api/employees/:id` - Delete employee (admin only)
- `GET /api/employees/count` - Get employee count (protected)

### Attendance
- `POST /api/attendance` - Mark attendance (admin only)
- `GET /api/attendance/today` - Get today's attendance (protected)
- `GET /api/attendance/monthly` - Get monthly attendance (protected)
- `GET /api/attendance/date/:date` - Get attendance by date (protected)
- `GET /api/attendance/employee/:employee_id` - Get employee attendance (protected)

### Salaries
- `POST /api/salaries` - Create salary record (admin only)
- `GET /api/salaries/overview` - Get monthly overview (protected)
- `GET /api/salaries/month/:month` - Get salaries by month (protected)
- `GET /api/salaries/employee/:employee_id` - Get employee salaries (protected)
- `PUT /api/salaries/:id/payment` - Update payment status (admin only)
- `DELETE /api/salaries/:id` - Delete salary record (admin only)

### Leaves
- `POST /api/leaves` - Apply for leave (protected)
- `GET /api/leaves` - Get all leaves (protected)
- `GET /api/leaves/pending/count` - Get pending count (protected)
- `GET /api/leaves/employee/:employee_id` - Get employee leaves (protected)
- `PUT /api/leaves/:id/status` - Update leave status (admin only)
- `DELETE /api/leaves/:id` - Delete leave (admin only)

## 🔐 Authentication

All protected routes require a JWT token in the Authorization header:

```
Authorization: Bearer <your_jwt_token>
```

## 📊 Database Schema

The application uses 5 main tables:

1. **users** - Authentication and user roles
2. **employees** - Employee information
3. **attendance** - Daily attendance records
4. **salaries** - Monthly salary records
5. **leaves** - Leave applications and status

See `database/schema.sql` for complete schema.

## 🏗️ Project Structure

```
backend/
├── config/
│   └── database.js          # Database connection
├── controllers/
│   ├── authController.js    # Authentication logic
│   ├── employeeController.js
│   ├── attendanceController.js
│   ├── salaryController.js
│   ├── leaveController.js
│   └── dashboardController.js
├── middleware/
│   └── auth.js              # JWT middleware
├── routes/
│   ├── authRoutes.js
│   ├── employeeRoutes.js
│   ├── attendanceRoutes.js
│   ├── salaryRoutes.js
│   ├── leaveRoutes.js
│   └── dashboardRoutes.js
├── database/
│   └── schema.sql           # Database schema
├── .env.example             # Environment variables template
├── package.json
└── server.js                # Main application file
```

## 🔧 Technologies Used

- **Express.js** - Web framework
- **MySQL2** - Database driver
- **JWT** - Authentication
- **bcryptjs** - Password hashing
- **CORS** - Cross-origin resource sharing
- **dotenv** - Environment variables

## 📝 License

MIT
