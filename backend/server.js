const express = require('express');
const dotenv = require('dotenv');
const cors = require('cors');
const path = require('path');
const connectDB = require('./src/config/database');

// Load env vars
dotenv.config();

// Connect to database
connectDB();

const app = express();

// ===== MIDDLEWARE =====
app.use(cors());
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Static folder for uploaded files (create 'uploads' folder in backend)
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// ===== API ROUTES =====
// Authentication routes (Login, Register, etc.)
app.use('/api/auth', require('./src/routes/authRoutes'));

// Admin routes (User, Course, Subject, Notice, Feedback management)
app.use('/api/admin', require('./src/routes/adminRoutes'));

// Teacher routes (Assignments, Attendance, Materials, etc.)
app.use('/api/teacher', require('./src/routes/teacherRoutes'));

// Student routes (Subjects, Assignments, Marks, Attendance, etc.)
app.use('/api/student', require('./src/routes/studentRoutes'));

// ===== ROOT ROUTE =====
app.get('/', (req, res) => {
  res.json({ 
    message: 'Student Management System API is running!',
    version: '1.0.0',
    endpoints: {
      auth: {
        login: 'POST /api/auth/login',
        register: 'POST /api/auth/register',
        me: 'GET /api/auth/me'
      },
      admin: {
        users: 'GET /api/admin/users',
        courses: 'GET/POST /api/admin/courses',
        subjects: 'GET/POST /api/admin/subjects',
        notices: 'GET/POST /api/admin/notices',
        dashboard: 'GET /api/admin/dashboard'
      },
      teacher: {
        subjects: 'GET /api/teacher/subjects',
        assignments: 'POST /api/teacher/assignments',
        attendance: 'POST /api/teacher/attendance',
        notices: 'GET /api/teacher/notices'
      },
      student: {
        subjects: 'GET /api/student/subjects',
        assignments: 'GET /api/student/assignments',
        marks: 'GET /api/student/marks',
        attendance: 'GET /api/student/attendance',
        dashboard: 'GET /api/student/dashboard',
        notices: 'GET /api/student/notices'
      }
    }
  });
});

// ===== ERROR HANDLING MIDDLEWARE =====
// This catches any errors and sends a proper response
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.stack);
  
  // Check if error has a status code
  const statusCode = err.statusCode || 500;
  
  res.status(statusCode).json({
    success: false,
    message: err.message || 'Something went wrong!',
    // Only show error details in development
    ...(process.env.NODE_ENV === 'development' && { stack: err.stack })
  });
});

// ===== 404 NOT FOUND HANDLER =====
// This handles any routes that don't exist
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `Route not found: ${req.method} ${req.originalUrl}`
  });
});

// ===== START SERVER =====
const PORT = process.env.PORT || 5000;

app.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  console.log(`📚 API Documentation: http://localhost:${PORT}/`);
  console.log(`🔗 Environment: ${process.env.NODE_ENV || 'development'}`);
});