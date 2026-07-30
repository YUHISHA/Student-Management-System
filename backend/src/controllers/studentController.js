const User = require('../models/user');
const Subject = require('../models/subject');
const Assignment = require('../models/assignment');
const Submission = require('../models/submission');
const Attendance = require('../models/attendance');
const Notice = require('../models/notice');
const Feedback = require('../models/feedback');
const StudyMaterial = require('../models/studyMaterial');

// ============ PROFILE & SUBJECTS ============

// @desc    Get student's enrolled subjects
// @route   GET /api/student/subjects
// @access  Private/Student
exports.getMySubjects = async (req, res) => {
  try {
    const student = await User.findById(req.user.id)
      .populate('course', 'name code duration description');

    if (!student.course) {
      return res.status(404).json({
        success: false,
        message: 'No course assigned to you. Please contact admin.'
      });
    }

    const subjects = await Subject.find({
      course: student.course._id,
      status: 'active'
    }).populate('teachers', 'name email profile');

    res.status(200).json({
      success: true,
      data: {
        course: student.course,
        batch: student.batch,
        subjects
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update student profile
// @route   PUT /api/student/profile
// @access  Private/Student
exports.updateProfile = async (req, res) => {
  try {
    const allowedUpdates = ['profile.phone', 'profile.address', 'profile.profilePicture'];
    const updates = {};
    
    Object.keys(req.body).forEach(key => {
      if (allowedUpdates.includes(key)) {
        updates[key] = req.body[key];
      }
    });

    const student = await User.findByIdAndUpdate(
      req.user.id,
      updates,
      { new: true, runValidators: true }
    ).select('-password');

    res.status(200).json({
      success: true,
      data: student
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ STUDY MATERIAL ============

// @desc    Get study materials
// @route   GET /api/student/materials
// @access  Private/Student
exports.getMyMaterials = async (req, res) => {
  try {
    const { subjectId, topic } = req.query;

    const student = await User.findById(req.user.id);
    const subjectQuery = {
      course: student.course,
      status: 'active'
    };
    if (subjectId) subjectQuery._id = subjectId;

    const subjects = await Subject.find(subjectQuery);
    const subjectIds = subjects.map(s => s._id);

    const materialQuery = {
      subject: { $in: subjectIds }
    };
    if (topic) materialQuery.topic = { $regex: topic, $options: 'i' };

    const materials = await StudyMaterial.find(materialQuery)
      .populate('subject', 'name code')
      .populate('uploadedBy', 'name')
      .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: materials
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Download material (increment count)
// @route   PUT /api/student/materials/:id/download
// @access  Private/Student
exports.downloadMaterial = async (req, res) => {
  try {
    const material = await StudyMaterial.findById(req.params.id);
    
    if (!material) {
      return res.status(404).json({
        success: false,
        message: 'Material not found'
      });
    }

    const student = await User.findById(req.user.id);
    const subject = await Subject.findById(material.subject);
    
    if (subject.course.toString() !== student.course.toString()) {
      return res.status(403).json({
        success: false,
        message: 'You do not have access to this material'
      });
    }

    material.downloads += 1;
    await material.save();

    res.status(200).json({
      success: true,
      data: material
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ ASSIGNMENTS ============

// @desc    Get student's assignments
// @route   GET /api/student/assignments
// @access  Private/Student
exports.getMyAssignments = async (req, res) => {
  try {
    const { status } = req.query;

    const student = await User.findById(req.user.id);
    const subjects = await Subject.find({
      course: student.course,
      status: 'active'
    });
    const subjectIds = subjects.map(s => s._id);

    const query = {
      subject: { $in: subjectIds }
    };

    const assignments = await Assignment.find(query)
      .populate('subject', 'name code')
      .populate('createdBy', 'name')
      .sort({ deadline: 1 });

    const submissions = await Submission.find({
      student: req.user.id,
      assignment: { $in: assignments.map(a => a._id) }
    });

    const submittedIds = submissions.map(s => s.assignment.toString());

    const now = new Date();
    const processedAssignments = assignments.map(assignment => {
      const isSubmitted = submittedIds.includes(assignment._id.toString());
      const submission = submissions.find(
        s => s.assignment.toString() === assignment._id.toString()
      );
      const isOverdue = !isSubmitted && assignment.deadline < now;
      const isOpen = assignment.isOpen && !isOverdue;

      let assignmentStatus = 'open';
      if (isSubmitted && submission) {
        assignmentStatus = submission.status === 'graded' ? 'graded' : 'submitted';
      } else if (isOverdue) {
        assignmentStatus = 'overdue';
      } else if (!assignment.isOpen) {
        assignmentStatus = 'closed';
      }

      if (status && assignmentStatus !== status) return null;

      return { ...assignment.toObject(), status: assignmentStatus, submission };
    }).filter(a => a !== null);

    return res.status(200).json({
      success: true,
      data: processedAssignments
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ CONTINUATION OF STUDENT CONTROLLER ============

// @desc    Submit assignment
// @route   POST /api/student/assignments/:id/submit
// @access  Private/Student
exports.submitAssignment = async (req, res) => {
  try {
    const { files } = req.body;

    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (!assignment.isOpen) {
      return res.status(400).json({
        success: false,
        message: 'Assignment submissions are closed'
      });
    }

    if (new Date() > assignment.deadline) {
      return res.status(400).json({
        success: false,
        message: 'Assignment deadline has passed'
      });
    }

    const existingSubmission = await Submission.findOne({
      assignment: req.params.id,
      student: req.user.id
    });

    if (existingSubmission) {
      existingSubmission.files = files || existingSubmission.files;
      existingSubmission.submittedAt = new Date();
      await existingSubmission.save();

      return res.status(200).json({
        success: true,
        data: existingSubmission,
        message: 'Assignment resubmitted successfully'
      });
    }

    const submission = await Submission.create({
      assignment: req.params.id,
      student: req.user.id,
      files: files || [],
      status: 'submitted'
    });

    await Assignment.findByIdAndUpdate(req.params.id, {
      $push: { submissions: submission._id }
    });

    res.status(201).json({
      success: true,
      data: submission
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get my submission for an assignment
// @route   GET /api/student/assignments/:id/submission
// @access  Private/Student
exports.getMySubmission = async (req, res) => {
  try {
    const submission = await Submission.findOne({
      assignment: req.params.id,
      student: req.user.id
    }).populate('grade.gradedBy', 'name');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'No submission found for this assignment'
      });
    }

    res.status(200).json({
      success: true,
      data: submission
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ ATTENDANCE ============

// @desc    Get student's attendance
// @route   GET /api/student/attendance
// @access  Private/Student
exports.getMyAttendance = async (req, res) => {
  try {
    const { subjectId } = req.query;

    const student = await User.findById(req.user.id);
    const subjectQuery = {
      course: student.course,
      status: 'active'
    };
    if (subjectId) subjectQuery._id = subjectId;

    const subjects = await Subject.find(subjectQuery);
    const subjectIds = subjects.map(s => s._id);

    const attendanceQuery = {
      student: req.user.id,
      subject: { $in: subjectIds }
    };

    const attendance = await Attendance.find(attendanceQuery)
      .populate('subject', 'name code')
      .sort({ date: -1 });

    // Calculate statistics
    const stats = {};
    attendance.forEach(record => {
      const subjectId = record.subject._id.toString();
      if (!stats[subjectId]) {
        stats[subjectId] = {
          subject: record.subject,
          present: 0,
          absent: 0,
          late: 0,
          total: 0
        };
      }
      stats[subjectId][record.status]++;
      stats[subjectId].total++;
    });

    Object.keys(stats).forEach(key => {
      const s = stats[key];
      s.presentPercentage = s.total > 0 ? Math.round((s.present / s.total) * 100 * 100) / 100 : 0;
      s.overallPercentage = s.total > 0 ? Math.round(((s.present + s.late * 0.5) / s.total) * 100 * 100) / 100 : 0;
    });

    res.status(200).json({
      success: true,
      data: {
        records: attendance,
        statistics: Object.values(stats)
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ MARKS ============

// @desc    Get student's marks
// @route   GET /api/student/marks
// @access  Private/Student
exports.getMyMarks = async (req, res) => {
  try {
    const submissions = await Submission.find({
      student: req.user.id,
      status: 'graded'
    })
    .populate({
      path: 'assignment',
      populate: {
        path: 'subject',
        select: 'name code'
      }
    })
    .sort({ 'assignment.subject.semester': 1 });

    const marksBySubject = {};
    submissions.forEach(sub => {
      if (!sub.assignment) return;
      const subjectId = sub.assignment.subject._id.toString();
      if (!marksBySubject[subjectId]) {
        marksBySubject[subjectId] = {
          subject: sub.assignment.subject,
          assignments: [],
          totalMarks: 0,
          earnedMarks: 0
        };
      }
      marksBySubject[subjectId].assignments.push({
        title: sub.assignment.title,
        maxMarks: sub.assignment.maxMarks,
        earnedMarks: sub.grade.score,
        feedback: sub.grade.feedback,
        gradedAt: sub.grade.gradedAt
      });
      marksBySubject[subjectId].totalMarks += sub.assignment.maxMarks;
      marksBySubject[subjectId].earnedMarks += sub.grade.score;
    });

    Object.keys(marksBySubject).forEach(key => {
      const s = marksBySubject[key];
      s.percentage = s.totalMarks > 0 
        ? Math.round((s.earnedMarks / s.totalMarks) * 100 * 100) / 100 
        : 0;
    });

    const allSubmissions = submissions.filter(s => s.assignment);
    const totalMaxMarks = allSubmissions.reduce((sum, s) => sum + s.assignment.maxMarks, 0);
    const totalEarnedMarks = allSubmissions.reduce((sum, s) => sum + s.grade.score, 0);
    const overallPercentage = totalMaxMarks > 0 
      ? Math.round((totalEarnedMarks / totalMaxMarks) * 100 * 100) / 100 
      : 0;

    res.status(200).json({
      success: true,
      data: {
        bySubject: Object.values(marksBySubject),
        overall: {
          totalAssignments: allSubmissions.length,
          totalMaxMarks,
          totalEarnedMarks,
          percentage: overallPercentage
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ NOTICES ============

// @desc    Get student's notices
// @route   GET /api/student/notices
// @access  Private/Student
exports.getMyNotices = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);

    const notices = await Notice.find({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'students' },
        {
          targetAudience: 'course',
          targetCourse: student.course
        },
        {
          targetAudience: 'batch',
          'targetBatch.year': student.batch?.year,
          'targetBatch.section': student.batch?.section
        }
      ],
      publishDate: { $lte: new Date() },
      $or: [
        { expiryDate: { $gte: new Date() } },
        { expiryDate: { $exists: false } }
      ]
    })
    .populate('createdBy', 'name')
    .sort({ priority: -1, createdAt: -1 });

    const processedNotices = notices.map(notice => {
      const isRead = notice.readBy.some(
        r => r.user.toString() === req.user.id
      );
      return {
        ...notice.toObject(),
        isRead
      };
    });

    res.status(200).json({
      success: true,
      data: processedNotices
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Mark notice as read
// @route   PUT /api/student/notices/:id/read
// @access  Private/Student
exports.markNoticeRead = async (req, res) => {
  try {
    const notice = await Notice.findById(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    const alreadyRead = notice.readBy.some(
      r => r.user.toString() === req.user.id
    );

    if (!alreadyRead) {
      notice.readBy.push({
        user: req.user.id,
        readAt: new Date()
      });
      await notice.save();
    }

    res.status(200).json({
      success: true,
      message: 'Notice marked as read'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ FEEDBACK ============

// @desc    Get feedback forms
// @route   GET /api/student/feedback
// @access  Private/Student
exports.getMyFeedbackForms = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);
    const subjects = await Subject.find({
      course: student.course,
      status: 'active'
    });
    const subjectIds = subjects.map(s => s._id);

    const feedbackForms = await Feedback.find({
      subject: { $in: subjectIds },
      isOpen: true,
      openDate: { $lte: new Date() },
      $or: [
        { closeDate: { $gte: new Date() } },
        { closeDate: { $exists: false } }
      ]
    })
    .populate('subject', 'name code')
    .populate('teacher', 'name')
    .sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      data: feedbackForms
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Submit feedback (ANONYMOUS)
// @route   POST /api/student/feedback/:id/submit
// @access  Private/Student
exports.submitFeedback = async (req, res) => {
  try {
    const { answers } = req.body;

    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback form not found'
      });
    }

    if (!feedback.isOpen) {
      return res.status(400).json({
        success: false,
        message: 'This feedback form is closed'
      });
    }

    const now = new Date();
    if (feedback.openDate > now) {
      return res.status(400).json({
        success: false,
        message: 'Feedback form is not open yet'
      });
    }
    if (feedback.closeDate && feedback.closeDate < now) {
      return res.status(400).json({
        success: false,
        message: 'Feedback submission deadline has passed'
      });
    }

    if (!Array.isArray(answers) || answers.length !== feedback.questions.length) {
      return res.status(400).json({
        success: false,
        message: 'Please answer all questions'
      });
    }

    // STORE ANONYMOUSLY - NO STUDENT LINK!
    feedback.responses.push({
      answers,
      submittedAt: new Date()
    });
    await feedback.save();

    res.status(201).json({
      success: true,
      message: 'Feedback submitted anonymously. Thank you!'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ DASHBOARD ============

// @desc    Get student dashboard
// @route   GET /api/student/dashboard
// @access  Private/Student
exports.getDashboard = async (req, res) => {
  try {
    const student = await User.findById(req.user.id);

    const subjectIds = await Subject.find({ 
      course: student.course, 
      status: 'active' 
    }).distinct('_id');

    // Upcoming deadlines (next 7 days)
    const upcomingDeadlines = await Assignment.find({
      subject: { $in: subjectIds },
      deadline: { 
        $gte: new Date(), 
        $lte: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000) 
      },
      isOpen: true
    })
    .populate('subject', 'name code')
    .sort({ deadline: 1 })
    .limit(5);

    // Unread notices
    const unreadNotices = await Notice.countDocuments({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'students' },
        { targetAudience: 'course', targetCourse: student.course }
      ],
      publishDate: { $lte: new Date() },
      $or: [
        { expiryDate: { $gte: new Date() } },
        { expiryDate: { $exists: false } }
      ],
      'readBy.user': { $ne: req.user.id }
    });

    // Pending assignments
    const allAssignments = await Assignment.find({
      subject: { $in: subjectIds },
      isOpen: true,
      deadline: { $gte: new Date() }
    });

    const submittedAssignments = await Submission.find({
      student: req.user.id,
      assignment: { $in: allAssignments.map(a => a._id) }
    });

    const pendingAssignments = allAssignments.length - submittedAssignments.length;

    // Recent grades
    const recentGrades = await Submission.find({
      student: req.user.id,
      status: 'graded'
    })
    .populate({
      path: 'assignment',
      populate: { path: 'subject', select: 'name code' }
    })
    .sort({ 'grade.gradedAt': -1 })
    .limit(5);

    res.status(200).json({
      success: true,
      data: {
        upcomingDeadlines,
        unreadNotices,
        pendingAssignments,
        totalAssignments: allAssignments.length,
        recentGrades,
        profile: {
          name: student.name,
          email: student.email,
          course: student.course,
          batch: student.batch
        }
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

