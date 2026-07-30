const User = require('../models/user');
const Course = require('../models/course');
const Subject = require('../models/subject');
const Notice = require('../models/notice');
const Feedback = require('../models/feedback'); 
// @desc    Create student (convenience wrapper)
// @route   POST /api/admin/students
// @access  Private/Admin
exports.createStudent = async (req, res) => {
  try {
    req.body.role = 'student';
    return exports.createUser(req, res);
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ USER MANAGEMENT ============

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private/Admin
exports.getUsers = async (req, res) => {
  try {
    const { role, course, status, search, page = 1, limit = 10 } = req.query;
    
    const query = {};
    if (role) query.role = role;
    if (course) query.course = course;
    if (status) query.status = status;
    if (search) {
      query.$or = [
        { name: { $regex: search, $options: 'i' } },
        { email: { $regex: search, $options: 'i' } }
      ];
    }

    const skip = (page - 1) * limit;

    const users = await User.find(query)
      .populate('course', 'name code')
      .skip(skip)
      .limit(parseInt(limit))
      .sort({ createdAt: -1 });

    const total = await User.countDocuments(query);

    res.status(200).json({
      success: true,
      data: users,
      pagination: {
        page: parseInt(page),
        limit: parseInt(limit),
        total,
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Create user (any role)
// @route   POST /api/admin/users
// @access  Private/Admin
exports.createUser = async (req, res) => {
  try {
    const { name, email, password, role, course, batch, status } = req.body;

    // Check if user exists
    const userExists = await User.findOne({ email });
    if (userExists) {
      return res.status(400).json({
        success: false,
        message: 'User with this email already exists'
      });
    }

    const userRole = role || 'student';

    const user = await User.create({
      name,
      email,
      password,
      role: userRole,
      course: userRole === 'student' ? course : undefined,
      batch: userRole === 'student' ? batch : undefined,
      status: status || 'active'
    });

    // Update course student count only for students
    if (userRole === 'student' && course) {
      await Course.findByIdAndUpdate(course, {
        $inc: { studentCount: 1 }
      });
    }

    res.status(201).json({
      success: true,
      data: user
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Bulk create students via CSV/Excel
// @route   POST /api/admin/students/bulk
// @access  Private/Admin
exports.bulkCreateStudents = async (req, res) => {
  try {
    // This will need multer for file upload
    // For now, we'll accept array of students
    const { students } = req.body;

    if (!Array.isArray(students) || students.length === 0) {
      return res.status(400).json({
        success: false,
        message: 'Please provide an array of students'
      });
    }

    const created = [];
    const failed = [];

    for (const studentData of students) {
      try {
        const student = await User.create({
          ...studentData,
          role: 'student',
          status: 'active'
        });
        created.push(student);
        
        // Update course count
        if (studentData.course) {
          await Course.findByIdAndUpdate(studentData.course, {
            $inc: { studentCount: 1 }
          });
        }
      } catch (error) {
        failed.push({
          email: studentData.email,
          error: error.message
        });
      }
    }

    res.status(201).json({
      success: true,
      created: created.length,
      failed: failed.length,
      data: { created, failed }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private/Admin
exports.updateUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow role change to admin via this route
    if (req.body.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot change role to admin'
      });
    }

    // If course is changing, update counts
    if (req.body.course && req.body.course !== user.course) {
      // Decrement old course
      if (user.course) {
        await Course.findByIdAndUpdate(user.course, {
          $inc: { studentCount: -1 }
        });
      }
      // Increment new course
      if (req.body.course) {
        await Course.findByIdAndUpdate(req.body.course, {
          $inc: { studentCount: 1 }
        });
      }
    }

    const updatedUser = await User.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.status(200).json({
      success: true,
      data: updatedUser
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete user (soft delete)
// @route   DELETE /api/admin/users/:id
// @access  Private/Admin
exports.deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    // Don't allow admin deletion
    if (user.role === 'admin') {
      return res.status(400).json({
        success: false,
        message: 'Cannot delete admin account'
      });
    }

    // Soft delete - just deactivate
    user.status = 'inactive';
    await user.save();

    // Decrement course count if student
    if (user.role === 'student' && user.course) {
      await Course.findByIdAndUpdate(user.course, {
        $inc: { studentCount: -1 }
      });
    }

    res.status(200).json({
      success: true,
      message: 'User deactivated successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Reset user password
// @route   PUT /api/admin/users/:id/reset-password
// @access  Private/Admin
exports.resetUserPassword = async (req, res) => {
  try {
    const { newPassword } = req.body;
    
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({
        success: false,
        message: 'Password must be at least 6 characters'
      });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({
        success: false,
        message: 'User not found'
      });
    }

    user.password = newPassword;
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Password reset successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ COURSE MANAGEMENT ============

// @desc    Create course
// @route   POST /api/admin/courses
// @access  Private/Admin
exports.createCourse = async (req, res) => {
  try {
    const course = await Course.create(req.body);
    res.status(201).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all courses
// @route   GET /api/admin/courses
// @access  Private/Admin
exports.getCourses = async (req, res) => {
  try {
    const courses = await Course.find()
      .sort({ createdAt: -1 })
      .populate({
        path: 'students',
        match: { role: 'student', status: 'active' }
      });

    res.status(200).json({
      success: true,
      data: courses
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update course
// @route   PUT /api/admin/courses/:id
// @access  Private/Admin
exports.updateCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      data: course
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Archive course
// @route   PUT /api/admin/courses/:id/archive
// @access  Private/Admin
exports.archiveCourse = async (req, res) => {
  try {
    const course = await Course.findByIdAndUpdate(
      req.params.id,
      { status: 'archived' },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Course archived successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ SUBJECT MANAGEMENT ============

// @desc    Create subject
// @route   POST /api/admin/subjects
// @access  Private/Admin
exports.createSubject = async (req, res) => {
  try {
    const { course, name, code, semester, creditHours } = req.body;

    // Check if course exists
    const courseExists = await Course.findById(course);
    if (!courseExists) {
      return res.status(404).json({
        success: false,
        message: 'Course not found'
      });
    }

    const subject = await Subject.create({
      name,
      code,
      course,
      semester,
      creditHours
    });

    res.status(201).json({
      success: true,
      data: subject
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get subjects by course
// @route   GET /api/admin/subjects
// @access  Private/Admin
exports.getSubjects = async (req, res) => {
  try {
    const { course, semester } = req.query;
    const query = {};
    if (course) query.course = course;
    if (semester) query.semester = semester;

    const subjects = await Subject.find(query)
      .populate('course', 'name code')
      .populate('teachers', 'name email');

    res.status(200).json({
      success: true,
      data: subjects
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Assign teacher to subject
// @route   POST /api/admin/subjects/:id/assign-teacher
// @access  Private/Admin
exports.assignTeacherToSubject = async (req, res) => {
  try {
    const { teacherId } = req.body;

    // Check if teacher exists
    const teacher = await User.findOne({ _id: teacherId, role: 'teacher' });
    if (!teacher) {
      return res.status(404).json({
        success: false,
        message: 'Teacher not found'
      });
    }

    const subject = await Subject.findById(req.params.id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Add teacher if not already assigned
    if (!subject.teachers.includes(teacherId)) {
      subject.teachers.push(teacherId);
      await subject.save();

      // Also update teacher's assigned subjects
      await User.findByIdAndUpdate(teacherId, {
        $addToSet: { assignedSubjects: subject._id }
      });
    }

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ SUBJECT MANAGEMENT (CONTINUED) ============

// @desc    Remove teacher from subject
// @route   DELETE /api/admin/subjects/:id/remove-teacher/:teacherId
// @access  Private/Admin
exports.removeTeacherFromSubject = async (req, res) => {
  try {
    const { id, teacherId } = req.params;

    const subject = await Subject.findById(id);
    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    // Remove teacher from subject
    subject.teachers = subject.teachers.filter(
      t => t.toString() !== teacherId
    );
    await subject.save();

    // Remove subject from teacher's assigned subjects
    await User.findByIdAndUpdate(teacherId, {
      $pull: { assignedSubjects: subject._id }
    });

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Update subject
// @route   PUT /api/admin/subjects/:id
// @access  Private/Admin
exports.updateSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    res.status(200).json({
      success: true,
      data: subject
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Archive subject
// @route   PUT /api/admin/subjects/:id/archive
// @access  Private/Admin
exports.archiveSubject = async (req, res) => {
  try {
    const subject = await Subject.findByIdAndUpdate(
      req.params.id,
      { status: 'archived' },
      { new: true }
    );

    if (!subject) {
      return res.status(404).json({
        success: false,
        message: 'Subject not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Subject archived successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ NOTICE MANAGEMENT ============

// @desc    Create notice
// @route   POST /api/admin/notices
// @access  Private/Admin
exports.createNotice = async (req, res) => {
  try {
    const noticeData = {
      ...req.body,
      createdBy: req.user.id
    };

    const notice = await Notice.create(noticeData);

    res.status(201).json({
      success: true,
      data: notice
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get all notices
// @route   GET /api/admin/notices
// @access  Private/Admin
exports.getNotices = async (req, res) => {
  try {
    const notices = await Notice.find()
      .populate('createdBy', 'name email')
      .populate('targetCourse', 'name code')
      .sort({ createdAt: -1 });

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

// @desc    Update notice
// @route   PUT /api/admin/notices/:id
// @access  Private/Admin
exports.updateNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    res.status(200).json({
      success: true,
      data: notice
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Delete notice
// @route   DELETE /api/admin/notices/:id
// @access  Private/Admin
exports.deleteNotice = async (req, res) => {
  try {
    const notice = await Notice.findByIdAndDelete(req.params.id);

    if (!notice) {
      return res.status(404).json({
        success: false,
        message: 'Notice not found'
      });
    }

    res.status(200).json({
      success: true,
      message: 'Notice deleted successfully'
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ FEEDBACK MANAGEMENT ============

// @desc    Create feedback form
// @route   POST /api/admin/feedback
// @access  Private/Admin
exports.createFeedbackForm = async (req, res) => {
  try {
    const feedbackData = {
      ...req.body,
      createdBy: req.user.id
    };

    const feedback = await Feedback.create(feedbackData);

    res.status(201).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get feedback forms
// @route   GET /api/admin/feedback
// @access  Private/Admin
exports.getFeedbackForms = async (req, res) => {
  try {
    const feedback = await Feedback.find()
      .populate('subject', 'name code')
      .populate('teacher', 'name email')
      .populate('createdBy', 'name email');

    res.status(200).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// @desc    Get feedback results (aggregated & anonymized)
// @route   GET /api/admin/feedback/:id/results
// @access  Private/Admin
exports.getFeedbackResults = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);

    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback form not found'
      });
    }

    // Aggregate results
    const results = {
      totalResponses: feedback.responses.length,
      questionResults: feedback.questions.map((q, index) => {
        const answers = feedback.responses.map(r => r.answers[index]);
        
        if (q.type === 'rating') {
          const numericAnswers = answers.filter(a => typeof a === 'number');
          const avg = numericAnswers.length > 0 
            ? numericAnswers.reduce((a, b) => a + b, 0) / numericAnswers.length
            : 0;
          
          return {
            question: q.question,
            type: q.type,
            averageRating: avg,
            totalRatings: numericAnswers.length,
            distribution: {
              1: numericAnswers.filter(a => a === 1).length,
              2: numericAnswers.filter(a => a === 2).length,
              3: numericAnswers.filter(a => a === 3).length,
              4: numericAnswers.filter(a => a === 4).length,
              5: numericAnswers.filter(a => a === 5).length
            }
          };
        } else if (q.type === 'multiple_choice') {
          const counts = {};
          q.options.forEach(opt => {
            counts[opt] = answers.filter(a => a === opt).length;
          });
          
          return {
            question: q.question,
            type: q.type,
            distribution: counts
          };
        } else {
          return {
            question: q.question,
            type: q.type,
            responses: answers.filter(a => a && a.trim().length > 0)
          };
        }
      })
    };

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

// @desc    Export feedback results
// @route   GET /api/admin/feedback/:id/export
// @access  Private/Admin
exports.exportFeedbackResults = async (req, res) => {
  try {
    const feedback = await Feedback.findById(req.params.id);
    
    if (!feedback) {
      return res.status(404).json({
        success: false,
        message: 'Feedback form not found'
      });
    }

    res.status(200).json({
      success: true,
      data: feedback
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};

// ============ DASHBOARD STATS ============

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private/Admin
exports.getDashboardStats = async (req, res) => {
  try {
    const [
      totalStudents,
      totalTeachers,
      totalCourses,
      totalSubjects,
      activeNotices,
      pendingFeedback
    ] = await Promise.all([
      User.countDocuments({ role: 'student', status: 'active' }),
      User.countDocuments({ role: 'teacher', status: 'active' }),
      Course.countDocuments({ status: 'active' }),
      Subject.countDocuments({ status: 'active' }),
      Notice.countDocuments({ 
        expiryDate: { $gte: new Date() },
        publishDate: { $lte: new Date() }
      }),
      Feedback.countDocuments({ isOpen: true })
    ]);

    res.status(200).json({
      success: true,
      data: {
        totalStudents,
        totalTeachers,
        totalCourses,
        totalSubjects,
        activeNotices,
        pendingFeedback
      }
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: error.message
    });
  }
};