const express = require('express');
const router = express.Router();
const { protect, authorize } = require('../middleware/auth');
const {
  getMySubjects,
  updateProfile,
  getMyMaterials,
  downloadMaterial,
  getMyAssignments,
  submitAssignment,
  getMySubmission,
  getMyAttendance,
  getMyMarks,
  getMyNotices,
  markNoticeRead,
  getMyFeedbackForms,
  submitFeedback,
  getDashboard
} = require('../controllers/studentController');

router.use(protect);
router.use(authorize('student'));

router.get('/subjects', getMySubjects);
router.put('/profile', updateProfile);
router.get('/materials', getMyMaterials);
router.put('/materials/:id/download', downloadMaterial);
router.get('/assignments', getMyAssignments);
router.post('/assignments/:id/submit', submitAssignment);
router.get('/assignments/:id/submission', getMySubmission);
router.get('/attendance', getMyAttendance);
router.get('/marks', getMyMarks);
router.get('/notices', getMyNotices);
router.put('/notices/:id/read', markNoticeRead);
router.get('/feedback', getMyFeedbackForms);
router.post('/feedback/:id/submit', submitFeedback);
router.get('/dashboard', getDashboard);

module.exports = router;
