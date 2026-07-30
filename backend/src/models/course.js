const mongoose = require('mongoose');

const courseSchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add course name'],
    trim: true
  },
  code: {
    type: String,
    required: [true, 'Please add course code'],
    unique: true,
    uppercase: true
  },
  duration: {
    type: String, // e.g., "4 Years", "2 Semesters"
    required: true
  },
  description: String,
  status: {
    type: String,
    enum: ['active', 'archived'],
    default: 'active'
  },
  studentCount: {
    type: Number,
    default: 0
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Virtual to get all students
courseSchema.virtual('students', {
  ref: 'User',
  localField: '_id',
  foreignField: 'course'
});

module.exports = mongoose.model('Course', courseSchema);