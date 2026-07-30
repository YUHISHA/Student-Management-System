const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  // User Management
  getUsers,
  createUser,
  createStudent,
  bulkCreateStudents,
  updateUser,
  deleteUser,
  resetUserPassword,
  
  // Course Management
  createCourse,
  getCourses,
  updateCourse,
  archiveCourse,
  
  // Subject Management
  createSubject,
  getSubjects,
  updateSubject,
  archiveSubject,
  assignTeacherToSubject,
  removeTeacherFromSubject,
  
  // Notice Management
  createNotice,
  getNotices,
  updateNotice,
  deleteNotice,
  
  // Feedback Management
  createFeedbackForm,
  getFeedbackForms,
  getFeedbackResults,
  exportFeedbackResults,
  
  // Dashboard
  getDashboardStats
} = require('../controllers/adminController');

// All routes require authentication and admin role
router.use(protect);
router.use(authorize('admin'));

// ===== USER MANAGEMENT =====
router.get('/users', getUsers);
router.post('/users', createUser);
router.post('/students', createStudent);
router.post('/students/bulk', bulkCreateStudents);
router.put('/users/:id', updateUser);
router.delete('/users/:id', deleteUser);
router.put('/users/:id/reset-password', resetUserPassword);

// ===== COURSE MANAGEMENT =====
router.post('/courses', createCourse);
router.get('/courses', getCourses);
router.put('/courses/:id', updateCourse);
router.put('/courses/:id/archive', archiveCourse);

// ===== SUBJECT MANAGEMENT =====
router.post('/subjects', createSubject);
router.get('/subjects', getSubjects);
router.put('/subjects/:id', updateSubject);
router.put('/subjects/:id/archive', archiveSubject);
router.post('/subjects/:id/assign-teacher', assignTeacherToSubject);
router.delete('/subjects/:id/remove-teacher/:teacherId', removeTeacherFromSubject);

// ===== NOTICE MANAGEMENT =====
router.post('/notices', createNotice);
router.get('/notices', getNotices);
router.put('/notices/:id', updateNotice);
router.delete('/notices/:id', deleteNotice);

// ===== FEEDBACK MANAGEMENT =====
router.post('/feedback', createFeedbackForm);
router.get('/feedback', getFeedbackForms);
router.get('/feedback/:id/results', getFeedbackResults);
router.get('/feedback/:id/export', exportFeedbackResults);

// ===== DASHBOARD =====
router.get('/dashboard', getDashboardStats);

module.exports = router;