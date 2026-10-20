const mongoose = require("mongoose");

const studentSchema = new mongoose.Schema(
  {
    studentName: {
      type: String,
      required: true,
      trim: true,
    },

    board: {
      type: String,
      required: true,
      enum: ["MP Board", "CBSE", "ICSE", "Other"],
    },

    className: {
      type: String,
      required: true,
      enum: [
        "1st", "2nd", "3rd", "4th", "5th", "6th",
        "7th", "8th", "9th", "10th", "11th", "12th",
      ],
    },

    rollNumber: {
      type: String,
      required: true,
      trim: true,
    },

    academicSession: {
      type: String,
      required: true,
      default: "2026-27",
    },
  },
  {
    timestamps: true,
  }
);

// Same board, class and session mein duplicate roll number nahi hoga.
studentSchema.index(
  {
    board: 1,
    className: 1,
    academicSession: 1,
    rollNumber: 1,
  },
  {
    unique: true,
  }
);

module.exports = mongoose.model("Student", studentSchema);