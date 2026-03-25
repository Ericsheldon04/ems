# 🏢 Employee Management System

A comprehensive full-stack web application for managing employees, attendance, salaries, and leave requests.

## 🌟 Overview

This Employee Management System is a modern, production-ready application built with:
- **Frontend**: React.js + Tailwind CSS
- **Backend**: Node.js + Express.js
- **Database**: MySQL
- **Authentication**: JWT with bcrypt password hashing

## ✨ Key Features

### 🔐 Authentication & Authorization
- Secure login and registration system
- JWT-based authentication
- Role-based access control (Admin/Staff)
- Password hashing with bcrypt

### 📊 Dashboard
- Real-time statistics and metrics
- Today's attendance summary
- Pending leave requests count
- Monthly salary overview
- Beautiful card-based UI

### 👥 Employee Management
- Complete CRUD operations
- Employee profiles with photos
- Search and pagination
- Role and salary management
- Status tracking (Active/Inactive)

### ✅ Attendance Module
- Daily attendance marking
- Date-wise attendance history
- Monthly attendance summaries
- Present/Absent/Half-day/Leave tracking

### 💰 Salary/Payroll Module
- Monthly salary records
- Allowances and deductions
- Payment status tracking (Paid/Unpaid/Pending)
- Salary history per employee
- Automated net salary calculations

### 🏖️ Leave Management
- Staff can apply for leaves
- Multiple leave types (Sick, Casual, Vacation, Emergency)
- Admin approval/rejection workflow
- Leave status tracking
- Admin remarks support

## 🏗️ Architecture

```
employee-management/
├── backend/                    # Node.js + Express API
│   ├── config/                # Database configuration
│   ├── controllers/           # Business logic
│   ├── middleware/            # Authentication middleware
│   ├── routes/                # API routes
│   ├── database/              # SQL schema
│   └── server.js              # Entry point
│
├── frontend/                   # React.js application
│   ├── src/
│   │   ├── components/        # Reusable components
│   │   ├── context/           # React context (Auth)
│   │   ├── pages/             # Page components
│   │   ├── utils/             # Utilities (API client)
│   │   └── App.js             # Main app
│   └── public/
│
└── README.md                   # This file
```

## 🚀 Quick Start

### Prerequisites
- Node.js (v14+)
- MySQL (v5.7+)
- npm or yarn

### 1. Clone the Repository
```bash
git clone <repository-url>
cd employee-management
```

### 2. Setup Backend

```bash
cd backend

# Install dependencies
npm install

# Configure environment
cp .env.example .env
# Edit .env with your database credentials

# Setup database
mysql -u root -p < database/schema.sql

# Start server
npm run dev
```

Backend will run on `http://localhost:5000`

### 3. Setup Frontend

```bash
cd frontend

# Install dependencies
npm install

# Start development server
npm start
```

Frontend will run on `http://localhost:3000`

## 📋 Database Setup

1. Create MySQL database:
```sql
CREATE DATABASE employee_management;
```

2. Run the schema file:
```bash
mysql -u root -p employee_management < backend/database/schema.sql
```

3. Update `.env` file with your database credentials

## 🔑 Default Admin Credentials

After running the schema, create an admin user:

**Email**: admin@company.com  
**Password**: admin123

> ⚠️ **Important**: Change the default password in production!

## 📚 API Documentation

### Base URL
```
http://localhost:5000/api
```

### Authentication Endpoints
- `POST /auth/register` - Register new user
- `POST /auth/login` - Login user
- `GET /auth/me` - Get current user

### Dashboard
- `GET /dashboard/stats` - Get dashboard statistics

### Employees
- `GET /employees` - Get all employees (with pagination & search)
- `GET /employees/:id` - Get single employee
- `POST /employees` - Create employee (Admin only)
- `PUT /employees/:id` - Update employee (Admin only)
- `DELETE /employees/:id` - Delete employee (Admin only)

### Attendance
- `POST /attendance` - Mark attendance (Admin only)
- `GET /attendance/today` - Get today's attendance
- `GET /attendance/monthly` - Get monthly summary
- `GET /attendance/employee/:id` - Get employee attendance

### Salaries
- `POST /salaries` - Create salary record (Admin only)
- `GET /salaries/overview` - Get monthly overview
- `GET /salaries/month/:month` - Get salaries by month
- `GET /salaries/employee/:id` - Get employee salaries
- `PUT /salaries/:id/payment` - Update payment status (Admin only)

### Leaves
- `POST /leaves` - Apply for leave
- `GET /leaves` - Get all leaves
- `GET /leaves/employee/:id` - Get employee leaves
- `PUT /leaves/:id/status` - Approve/Reject leave (Admin only)

## 🎨 UI Features

- **Modern Design**: Clean, professional interface with Tailwind CSS
- **Responsive**: Works seamlessly on desktop, tablet, and mobile
- **Animations**: Smooth transitions and micro-interactions
- **Dark Mode Ready**: Color scheme prepared for dark mode
- **Accessible**: Semantic HTML and ARIA labels

## 🔒 Security Features

- JWT token-based authentication
- Password hashing with bcrypt (10 rounds)
- Protected API routes
- Role-based access control
- SQL injection prevention (parameterized queries)
- CORS configuration
- Input validation

## 📱 Responsive Breakpoints

- **Mobile**: < 768px
- **Tablet**: 768px - 1024px
- **Desktop**: > 1024px

## 🛠️ Tech Stack

### Frontend
- React.js 18
- React Router DOM
- Axios
- Tailwind CSS
- Heroicons

### Backend
- Node.js
- Express.js
- MySQL2
- JWT (jsonwebtoken)
- bcryptjs
- CORS
- dotenv

## 📊 Database Schema

### Tables
1. **users** - Authentication and user roles
2. **employees** - Employee information
3. **attendance** - Daily attendance records
4. **salaries** - Monthly salary records
5. **leaves** - Leave applications

See `backend/database/schema.sql` for complete schema.

## 🚧 Future Enhancements

- [ ] Email notifications
- [ ] Export to Excel/PDF
- [ ] Advanced reporting
- [ ] Performance reviews
- [ ] Document management
- [ ] Payslip generation
- [ ] Multi-language support
- [ ] Dark mode
- [ ] Mobile app (React Native)

## 📝 Environment Variables

### Backend (.env)
```env
PORT=5000
DB_HOST=localhost
DB_USER=root
DB_PASSWORD=your_password
DB_NAME=employee_management
JWT_SECRET=your_secret_key
JWT_EXPIRE=7d
CLIENT_URL=http://localhost:3000
```

### Frontend (.env)
```env
REACT_APP_API_URL=http://localhost:5000/api
```

## 🤝 Contributing

1. Fork the repository
2. Create your feature branch (`git checkout -b feature/AmazingFeature`)
3. Commit your changes (`git commit -m 'Add some AmazingFeature'`)
4. Push to the branch (`git push origin feature/AmazingFeature`)
5. Open a Pull Request

## 📄 License

This project is licensed under the MIT License.

## 👨‍💻 Author

Created with ❤️ for efficient employee management

## 🙏 Acknowledgments

- React.js team for the amazing framework
- Tailwind CSS for the utility-first CSS framework
- Express.js for the robust backend framework
- MySQL for the reliable database system

---

**Happy Managing! 🎉**
