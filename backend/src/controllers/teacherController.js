const User = require('../models/user');
const Subject = require('../models/subject');
const Assignment = require('../models/assignment');
const Submission = require('../models/submission');
const Attendance = require('../models/attendance');
const Notice = require('../models/notice');
const StudyMaterial = require('../models/studyMaterial');

// ============ PROFILE & SUBJECTS ============

// @desc    Get teacher's assigned subjects
// @route   GET /api/teacher/subjects
// @access  Private/Teacher
exports.getMySubjects = async (req, res) => {
  try {
    const teacher = await User.findById(req.user.id)
      .populate({
        path: 'assignedSubjects',
        populate: {
          path: 'course',
          select: 'name code'
        }
      });

    res.status(200).json({
      success: true,
      data: teacher.assignedSubjects
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get students for a subject
// @route   GET /api/teacher/subjects/:id/students
// @access  Private/Teacher
exports.getSubjectStudents = async (req, res) => {
  try {
    const subject = await Subject.findById(req.params.id);
    
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Check if teacher is assigned to this subject
    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const students = await User.find({
      role: 'student',
      course: subject.course,
      status: 'active'
    }).select('name email profile batch');

    res.status(200).json({
      success: true,
      data: students
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ STUDY MATERIAL ============

// @desc    Upload study material
// @route   POST /api/teacher/materials
// @access  Private/Teacher
exports.uploadMaterial = async (req, res) => {
  try {
    const { subjectId, title, description, topic, fileUrl, week, chapter } = req.body;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const material = await StudyMaterial.create({
      title,
      description,
      topic,
      subject: subjectId,
      uploadedBy: req.user.id,
      fileUrl,
      week,
      chapter
    });

    res.status(201).json({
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

// @desc    Get materials for a subject
// @route   GET /api/teacher/materials/subject/:subjectId
// @access  Private/Teacher
exports.getSubjectMaterials = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const materials = await StudyMaterial.find({ subject: subjectId })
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

// ============ ASSIGNMENT MANAGEMENT ============

// @desc    Create assignment
// @route   POST /api/teacher/assignments
// @access  Private/Teacher
exports.createAssignment = async (req, res) => {
  try {
    const { subjectId, title, description, deadline, maxMarks, attachments } = req.body;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const assignment = await Assignment.create({
      title,
      description,
      subject: subjectId,
      createdBy: req.user.id,
      deadline: new Date(deadline),
      maxMarks,
      attachments: attachments || []
    });

    res.status(201).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get assignments for subject
// @route   GET /api/teacher/assignments/subject/:subjectId
// @access  Private/Teacher
exports.getSubjectAssignments = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const assignments = await Assignment.find({ subject: subjectId })
      .populate('submissions')
      .sort({ deadline: 1 });

    res.status(200).json({
      success: true,
      data: assignments
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update assignment
// @route   PUT /api/teacher/assignments/:id
// @access  Private/Teacher
exports.updateAssignment = async (req, res) => {
  try {
    let assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (assignment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You did not create this assignment'
      });
    }

    assignment = await Assignment.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Toggle assignment open/close
// @route   PUT /api/teacher/assignments/:id/toggle
// @access  Private/Teacher
exports.toggleAssignment = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (assignment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You did not create this assignment'
      });
    }

    assignment.isOpen = !assignment.isOpen;
    await assignment.save();

    res.status(200).json({
      success: true,
      data: assignment
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get submissions for assignment
// @route   GET /api/teacher/assignments/:id/submissions
// @access  Private/Teacher
exports.getAssignmentSubmissions = async (req, res) => {
  try {
    const assignment = await Assignment.findById(req.params.id);

    if (!assignment) {
      return res.status(404).json({
        success: false,
        message: 'Assignment not found'
      });
    }

    if (assignment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You did not create this assignment'
      });
    }

    const submissions = await Submission.find({ assignment: req.params.id })
      .populate('student', 'name email profile')
      .sort({ submittedAt: -1 });

    const subject = await Subject.findById(assignment.subject);
    const allStudents = await User.find({
      role: 'student',
      course: subject.course,
      status: 'active'
    }).select('_id name email');

    const submittedIds = submissions.map(s => s.student._id.toString());
    const notSubmitted = allStudents.filter(
      s => !submittedIds.includes(s._id.toString())
    );

    res.status(200).json({
      success: true,
      data: {
        submitted: submissions,
        notSubmitted,
        totalStudents: allStudents.length,
        submittedCount: submissions.length
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Grade a submission
// @route   PUT /api/teacher/submissions/:id/grade
// @access  Private/Teacher
exports.gradeSubmission = async (req, res) => {
  try {
    const { score, feedback } = req.body;

    const submission = await Submission.findById(req.params.id)
      .populate('assignment');

    if (!submission) {
      return res.status(404).json({
        success: false,
        message: 'Submission not found'
      });
    }

    const assignment = await Assignment.findById(submission.assignment._id);
    if (assignment.createdBy.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to grade this submission'
      });
    }

    if (score > assignment.maxMarks) {
      return res.status(400).json({
        success: false,
        message: `Score cannot exceed ${assignment.maxMarks}`
      });
    }

    submission.grade = {
      score,
      feedback,
      gradedBy: req.user.id,
      gradedAt: new Date()
    };
    submission.status = 'graded';
    await submission.save();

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

// @desc    Bulk grade submissions
// @route   PUT /api/teacher/submissions/bulk-grade
// @access  Private/Teacher
exports.bulkGradeSubmissions = async (req, res) => {
  try {
    const { submissions } = req.body;

    if (!Array.isArray(submissions) || submissions.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide submissions array'
      });
    }

    const results = [];
    for (const sub of submissions) {
      try {
        const submission = await Submission.findById(sub.submissionId);
        if (!submission) continue;

        const assignment = await Assignment.findById(submission.assignment);
        if (assignment.createdBy.toString() !== req.user.id) continue;

        if (sub.score > assignment.maxMarks) continue;

        submission.grade = {
          score: sub.score,
          feedback: sub.feedback || '',
          gradedBy: req.user.id,
          gradedAt: new Date()
        };
        submission.status = 'graded';
        await submission.save();
        
        results.push({
          submissionId: sub.submissionId,
          success: true
        });
      } catch (error) {
        results.push({
          submissionId: sub.submissionId,
          success: false,
          error: error.message
        });
      }
    }

    res.status(200).json({
      success: true,
      data: results
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ ATTENDANCE MANAGEMENT ============

// @desc    Take attendance
// @route   POST /api/teacher/attendance
// @access  Private/Teacher
exports.takeAttendance = async (req, res) => {
  try {
    const { subjectId, date, records } = req.body;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const attendanceRecords = [];
    for (const record of records) {
      const { studentId, status } = record;

      let attendance = await Attendance.findOne({
        subject: subjectId,
        student: studentId,
        date: new Date(date)
      });

      if (attendance) {
        // Update existing with audit trail
        if (attendance.status !== status) {
          attendance.editHistory.push({
            previousStatus: attendance.status,
            newStatus: status,
            editedBy: req.user.id,
            editedAt: new Date()
          });
        }
        attendance.status = status;
        attendance.markedBy = req.user.id;
        await attendance.save();
      } else {
        attendance = await Attendance.create({
          subject: subjectId,
          student: studentId,
          date: new Date(date),
          status,
          markedBy: req.user.id
        });
      }

      attendanceRecords.push(attendance);
    }

    res.status(201).json({
      success: true,
      data: attendanceRecords
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get attendance for subject
// @route   GET /api/teacher/attendance/subject/:subjectId
// @access  Private/Teacher
exports.getSubjectAttendance = async (req, res) => {
  try {
    const { subjectId } = req.params;
    const { startDate, endDate, studentId } = req.query;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const query = { subject: subjectId };
    if (startDate || endDate) {
      query.date = {};
      if (startDate) query.date.$gte = new Date(startDate);
      if (endDate) query.date.$lte = new Date(endDate);
    }
    if (studentId) query.student = studentId;

    const attendance = await Attendance.find(query)
      .populate('student', 'name email profile')
      .sort({ date: -1 });

    res.status(200).json({
      success: true,
      data: attendance
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get attendance statistics
// @route   GET /api/teacher/attendance/stats/:subjectId
// @access  Private/Teacher
exports.getAttendanceStats = async (req, res) => {
  try {
    const { subjectId } = req.params;

    const subject = await Subject.findById(subjectId);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    if (!subject.teachers.includes(req.user.id)) {
      return res.status(403).json({
        success: false,
        message: 'You are not assigned to this subject'
      });
    }

    const students = await User.find({
      role: 'student',
      course: subject.course,
      status: 'active'
    });

    const stats = [];
    for (const student of students) {
      const attendance = await Attendance.find({
        subject: subjectId,
        student: student._id
      });

      const present = attendance.filter(a => a.status === 'present').length;
      const absent = attendance.filter(a => a.status === 'absent').length;
      const late = attendance.filter(a => a.status === 'late').length;
      const total = attendance.length;

      const percentage = total > 0 ? (present / total) * 100 : 0;

      stats.push({
        student: {
          _id: student._id,
          name: student.name,
          email: student.email
        },
        present,
        absent,
        late,
        total,
        percentage: Math.round(percentage * 100) / 100,
        isBelowThreshold: percentage < 75
      });
    }

    res.status(200).json({
      success: true,
      data: stats
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ NOTICES ============

// @desc    Get teacher notices
// @route   GET /api/teacher/notices
// @access  Private/Teacher
exports.getMyNotices = async (req, res) => {
  try {
    const notices = await Notice.find({
      $or: [
        { targetAudience: 'all' },
        { targetAudience: 'teachers' }
      ],
      publishDate: { $lte: new Date() },
      $or: [
        { expiryDate: { $gte: new Date() } },
        { expiryDate: { $exists: false } }
      ]
    })
    .populate('createdBy', 'name email')
    .sort({ priority: -1, createdAt: -1 });

    res.status(200).json({
      success: true,
      data: notices
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};