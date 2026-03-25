# Employee Management System - Frontend

A modern, responsive Employee Management System built with React.js and Tailwind CSS.

## 🎨 Features

- **Modern UI/UX**
  - Responsive design with Tailwind CSS
  - Smooth animations and transitions
  - Card-based dashboard layout
  - Mobile-friendly sidebar navigation

- **Authentication**
  - Secure login and registration
  - JWT token management
  - Protected routes
  - Role-based UI elements

- **Employee Management**
  - View employees in a searchable table
  - Add/Edit/Delete employees (Admin only)
  - Pagination support
  - Employee profile with photo

- **Dashboard**
  - Real-time statistics
  - Attendance summary
  - Pending leaves count
  - Salary overview

- **Attendance Module**
  - Mark daily attendance
  - View attendance history
  - Monthly reports

- **Salary Module**
  - Process monthly salaries
  - Track payment status
  - Salary history

- **Leave Management**
  - Apply for leaves
  - Approve/Reject leaves (Admin)
  - Leave status tracking

## 📋 Prerequisites

- Node.js (v14 or higher)
- npm or yarn
- Backend API running on port 5000

## 🛠️ Installation

1. **Install dependencies**
   ```bash
   cd frontend
   npm install
   ```

2. **Configure environment**
   
   Create a `.env` file in the frontend directory:
   ```env
   REACT_APP_API_URL=http://localhost:5000/api
   ```

3. **Start development server**
   ```bash
   npm start
   ```

   The app will open at `http://localhost:3000`

## 🏗️ Project Structure

```
frontend/
├── public/
├── src/
│   ├── components/
│   │   ├── Layout.js           # Main layout with sidebar
│   │   ├── PrivateRoute.js     # Protected route wrapper
│   │   └── EmployeeModal.js    # Add/Edit employee modal
│   ├── context/
│   │   └── AuthContext.js      # Authentication context
│   ├── pages/
│   │   ├── Login.js            # Login page
│   │   ├── Register.js         # Registration page
│   │   ├── Dashboard.js        # Dashboard with stats
│   │   ├── Employees.js        # Employee management
│   │   ├── Attendance.js       # Attendance tracking
│   │   ├── Salary.js           # Salary management
│   │   └── Leaves.js           # Leave management
│   ├── utils/
│   │   └── api.js              # Axios instance
│   ├── App.js                  # Main app with routing
│   ├── index.css               # Tailwind styles
│   └── index.js                # Entry point
├── .env                        # Environment variables
├── tailwind.config.js          # Tailwind configuration
├── postcss.config.js           # PostCSS configuration
└── package.json
```

## 🎨 Design System

### Colors
- **Primary**: Blue gradient (#0ea5e9 to #0284c7)
- **Success**: Green (#10b981)
- **Danger**: Red (#ef4444)
- **Warning**: Yellow (#f59e0b)

### Components
- **Buttons**: `.btn-primary`, `.btn-secondary`, `.btn-danger`, `.btn-success`
- **Cards**: `.card`
- **Inputs**: `.input-field`
- **Labels**: `.label`
- **Badges**: `.badge`, `.badge-success`, `.badge-danger`, `.badge-warning`, `.badge-info`
- **Tables**: `.table-container`, `.table`, `.table-header`, `.table-body`

## 🔐 Authentication

The app uses JWT tokens stored in localStorage:
- Token is automatically attached to all API requests
- Expired tokens redirect to login page
- User info is persisted across page refreshes

## 📱 Responsive Design

- **Mobile**: Hamburger menu, stacked cards
- **Tablet**: 2-column grid
- **Desktop**: Full sidebar, 4-column grid

## 🚀 Available Scripts

- `npm start` - Start development server
- `npm run build` - Build for production
- `npm test` - Run tests
- `npm run eject` - Eject from Create React App

## 🌐 API Integration

All API calls are made through the `api.js` utility which:
- Adds authentication token to requests
- Handles 401 errors (redirects to login)
- Provides centralized error handling

## 📊 Features by Role

### Admin
- Full CRUD access to employees
- Mark attendance
- Process salaries
- Approve/Reject leaves
- View all statistics

### Staff
- View employees
- View own attendance
- View own salary
- Apply for leaves
- View dashboard

## 🎯 Future Enhancements

- [ ] Advanced filtering and sorting
- [ ] Export to Excel/PDF
- [ ] Email notifications
- [ ] Performance reviews
- [ ] Document management
- [ ] Payslip generation
- [ ] Attendance calendar view
- [ ] Leave balance tracking

## 📝 License

MIT

## 👥 Demo Credentials

**Admin Account:**
- Email: admin@company.com
- Password: admin123

**Staff Account:**
- Register a new account with role "staff"
