const mongoose = require("mongoose");

const MONTHS = [
  "January",
  "February",
  "March",
  "April",
  "May",
  "June",
  "July",
  "August",
  "September",
  "October",
  "November",
  "December",
];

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
  // Link to the Student collection
  studentId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: "Student"
  },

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

  // Result session, e.g. June 2026
  examMonth: {
    type: String,
    enum: MONTHS
  },

  examYear: {
    type: Number,
    min: 2000,
    max: 2100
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
    default: "",
    maxlength: 300
  },

  isNewResult: {
    type: Boolean,
    default: true
  }

}, {
  timestamps: true
});

module.exports = mongoose.model("Result", ResultSchema);