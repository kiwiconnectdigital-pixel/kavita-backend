const Student = require("../models/Student");

// CREATE STUDENT
exports.createStudent = async (req, res) => {
  try {
    const {
      studentName,
      board,
      className,
      rollNumber,
      academicSession,
    } = req.body;

    if (
      !studentName?.trim() ||
      !board ||
      !className ||
      !rollNumber?.trim() ||
      !academicSession?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please fill all required fields.",
      });
    }

    const student = await Student.create({
      studentName,
      board,
      className,
      rollNumber,
      academicSession,
    });

    res.status(201).json({
      success: true,
      message: "Student saved successfully!",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message:
          "This roll number already exists for this board, class and session.",
      });
    }

    if (error.name === "ValidationError") {
      return res.status(400).json({
        success: false,
        message: error.message,
      });
    }

    console.error("Create student error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to save student.",
    });
  }
};

// GET ALL STUDENTS
exports.getStudents = async (req, res) => {
  try {
    const students = await Student.find().sort({
      createdAt: -1,
    });

    res.status(200).json({
      success: true,
      count: students.length,
      students,
    });
  } catch (error) {
    console.error("Get students error:", error);

    res.status(500).json({
      success: false,
      message: "Failed to fetch students.",
    });
  }
};

// GET SINGLE STUDENT
exports.getStudentById = async (req, res) => {
  try {
    const student = await Student.findById(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      student,
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Invalid student ID.",
    });
  }
};

// UPDATE STUDENT
exports.updateStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student updated successfully!",
      student,
    });
  } catch (error) {
    if (error.code === 11000) {
      return res.status(409).json({
        success: false,
        message: "This roll number already exists.",
      });
    }

    res.status(400).json({
      success: false,
      message: error.message || "Failed to update student.",
    });
  }
};

// DELETE STUDENT
exports.deleteStudent = async (req, res) => {
  try {
    const student = await Student.findByIdAndDelete(req.params.id);

    if (!student) {
      return res.status(404).json({
        success: false,
        message: "Student not found.",
      });
    }

    res.status(200).json({
      success: true,
      message: "Student deleted successfully!",
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      message: "Failed to delete student.",
    });
  }
};