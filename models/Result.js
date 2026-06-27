const mongoose = require("mongoose");

const SubjectSchema = new mongoose.Schema({
  subjectName: {
    type: String,
    required: true
  },

  obtainedMarks: {
    type: Number,
    default: 0
  },

  totalMarks: {
    type: Number,
    default: 100
  },

  grade: {
    type: String,
    default: ""
  }
});

const ResultSchema = new mongoose.Schema({
  studentName: {
    type: String,
    required: true
  },

  rollNumber: {
    type: String,
    required: true
  },

  boardName: {
    type: String,
    required: true
  },

  className: {
    type: String,
    required: true
  },

  examName: {
    type: String,
    required: true
  },

  examType: {
    type: String,
    enum: [
      "Annual Exam",
      "Half Yearly",
      "Quarterly",
      "Unit Test",
      "Monthly Test",
      "Pre Board",
      "Other"
    ],
    default: "Annual Exam"
  },

  subjects: [SubjectSchema],

  totalObtainedMarks: {
    type: Number,
    default: 0
  },

  totalMaximumMarks: {
    type: Number,
    default: 0
  },

  percentage: {
    type: Number,
    default: 0
  },

  result: {
    type: String,
    enum: ["Pass", "Fail"],
    default: "Pass"
  },

  remarks: {
    type: String,
    default: ""
  },

  isNewResult: {
    type: Boolean,
    default: true
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Result", ResultSchema);