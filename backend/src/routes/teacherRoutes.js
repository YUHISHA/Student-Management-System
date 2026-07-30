const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMySubjects,
  getSubjectStudents,
  uploadMaterial,
  getSubjectMaterials,
  createAssignment,
  getSubjectAssignments,
  updateAssignment,
  toggleAssignment,
  getAssignmentSubmissions,
  gradeSubmission,
  bulkGradeSubmissions,
  takeAttendance,
  getSubjectAttendance,
  getAttendanceStats,
  getMyNotices
} = require('../controllers/teacherController');

// All routes require authentication and teacher role
router.use(protect);
router.use(authorize('teacher'));

// ===== SUBJECTS =====
router.get('/subjects', getMySubjects);
router.get('/subjects/:id/students', getSubjectStudents);

// ===== MATERIALS =====
router.post('/materials', uploadMaterial);
router.get('/materials/subject/:subjectId', getSubjectMaterials);

// ===== ASSIGNMENTS =====
router.post('/assignments', createAssignment);
router.get('/assignments/subject/:subjectId', getSubjectAssignments);
router.put('/assignments/:id', updateAssignment);
router.put('/assignments/:id/toggle', toggleAssignment);
router.get('/assignments/:id/submissions', getAssignmentSubmissions);

// ===== SUBMISSIONS =====
router.put('/submissions/:id/grade', gradeSubmission);
router.put('/submissions/bulk-grade', bulkGradeSubmissions);

// ===== ATTENDANCE =====
router.post('/attendance', takeAttendance);
router.get('/attendance/subject/:subjectId', getSubjectAttendance);
router.get('/attendance/stats/:subjectId', getAttendanceStats);

// ===== NOTICES =====
router.get('/notices', getMyNotices);

module.exports = router;