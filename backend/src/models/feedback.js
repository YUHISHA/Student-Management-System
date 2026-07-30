const mongoose = require('mongoose');

const feedbackSchema = new mongoose.Schema({
  subject: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Subject',
    required: true
  },
  teacher: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  questions: [{
    question: {
      type: String,
      required: true
    },
    type: {
      type: String,
      enum: ['rating', 'multiple_choice', 'text'],
      default: 'rating'
    },
    options: [String], // For multiple choice
    required: {
      type: Boolean,
      default: true
    }
  }],
  isOpen: {
    type: Boolean,
    default: true
  },
  openDate: {
    type: Date,
    default: Date.now
  },
  closeDate: Date,
  responses: [{
    // ANONYMOUS - No student link!
    answers: [mongoose.Schema.Types.Mixed],
    submittedAt: {
      type: Date,
      default: Date.now
    }
  }],
  createdBy: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User'
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('Feedback', feedbackSchema);