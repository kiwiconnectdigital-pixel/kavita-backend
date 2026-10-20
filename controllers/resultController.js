const mongoose = require("mongoose");
const Result = require("../models/Result");
const XLSX = require("xlsx");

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

// Grade is always calculated on the server from marks
const calculateGrade = (obtained, total) => {
  const percent = (obtained / total) * 100;

  if (percent >= 90) return "A+";
  if (percent >= 80) return "A";
  if (percent >= 70) return "B+";
  if (percent >= 60) return "B";
  if (percent >= 50) return "C";
  if (percent >= 33) return "D";
  return "F";
};

exports.createResult = async (req, res) => {
  try {
    const {
      studentId,
      studentName,
      rollNumber,
      boardName,
      className,
      examType,
      examMonth,
      examYear,
      subjects,
      remarks,
    } = req.body;

    // Validate student details
    if (
      !studentName?.trim() ||
      !rollNumber?.trim() ||
      !boardName?.trim() ||
      !className?.trim()
    ) {
      return res.status(400).json({
        success: false,
        message: "Please provide all student details",
      });
    }

    // Validate month and year
    const year = Number(examYear);

    if (!MONTHS.includes(examMonth)) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid exam month",
      });
    }

    if (!Number.isInteger(year) || year < 2000 || year > 2100) {
      return res.status(400).json({
        success: false,
        message: "Please select a valid exam year",
      });
    }

    // Validate subjects
    if (!Array.isArray(subjects) || subjects.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Please add at least one subject",
      });
    }

    let totalObtainedMarks = 0;
    let totalMaximumMarks = 0;

    const formattedSubjects = [];
    const usedSubjects = new Set();

    for (const subject of subjects) {
      const subjectName = subject.subjectName?.trim();
      const obtainedMarks = Number(subject.obtainedMarks);
      const totalMarks = Number(subject.totalMarks);

      if (
        !subjectName ||
        subject.obtainedMarks === "" ||
        subject.totalMarks === "" ||
        !Number.isFinite(obtainedMarks) ||
        !Number.isFinite(totalMarks) ||
        obtainedMarks < 0 ||
        totalMarks <= 0 ||
        obtainedMarks > totalMarks
      ) {
        return res.status(400).json({
          success: false,
          message: "Please enter valid subject marks",
        });
      }

      // Block duplicate subjects
      const key = subjectName.toLowerCase();

      if (usedSubjects.has(key)) {
        return res.status(400).json({
          success: false,
          message: `${subjectName} is added more than once`,
        });
      }

      usedSubjects.add(key);

      totalObtainedMarks += obtainedMarks;
      totalMaximumMarks += totalMarks;

      formattedSubjects.push({
        subjectName,
        obtainedMarks,
        totalMarks,
        grade: calculateGrade(obtainedMarks, totalMarks), // auto grade
      });
    }

    // Calculate overall percentage
    const overallPercentage = Number(
      ((totalObtainedMarks / totalMaximumMarks) * 100).toFixed(2)
    );

    // Passing rule: at least 33% in every subject
    const hasFailedSubject = formattedSubjects.some(
      (subject) =>
        (subject.obtainedMarks / subject.totalMarks) * 100 < 33
    );

    const resultStatus = hasFailedSubject ? "Fail" : "Pass";

    // Save result in MongoDB
    const result = await Result.create({
      studentId: studentId || undefined,
      studentName: studentName.trim(),
      rollNumber: rollNumber.trim(),
      boardName: boardName.trim(),
      className: className.trim(),
      examType,
      examMonth,
      examYear: year,
      subjects: formattedSubjects,
      totalObtainedMarks,
      totalMaximumMarks,
      percentage: overallPercentage,
      result: resultStatus,
      remarks: (remarks || "").trim().slice(0, 300),
    });

    return res.status(201).json({
      success: true,
      message: "Result added successfully",
      result,
    });
  } catch (error) {
    console.error("Create result error:", error);

    return res.status(500).json({
      success: false,
      message: error.message,
    });
  }
};

exports.getResults = async (req, res) => {

  try {

    // Optional filter: /api/results?studentId=...&rollNumber=...&boardName=...&className=...
    // Matches results linked by studentId, and older results (saved before
    // the student dropdown existed) by roll number + board + class.
    const { studentId, rollNumber, boardName, className } = req.query;
    const filter = {};

    if (studentId) {
      const conditions = [];

      if (mongoose.Types.ObjectId.isValid(studentId)) {
        conditions.push({ studentId });
      }

      if (rollNumber && boardName && className) {
        conditions.push({ rollNumber, boardName, className });
      }

      if (conditions.length === 0) {
        return res.status(400).json({
          success: false,
          message: "Invalid student filter"
        });
      }

      filter.$or = conditions;
    }

    const results = await Result.find(filter).sort({
      createdAt: -1
    });

    res.json({
      success: true,
      results
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.getResultById = async (req, res) => {

  try {

    const result = await Result.findById(req.params.id);

    if (!result) {
      return res.status(404).json({
        success: false,
        message: "Result not found"
      });
    }

    res.json({
      success: true,
      result
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.updateResult = async (req, res) => {

  try {

    const result = await Result.findByIdAndUpdate(
      req.params.id,
      req.body,
      { new: true, runValidators: true }
    );

    res.json({
      success: true,
      result
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.deleteResult = async (req, res) => {

  try {

    await Result.findByIdAndDelete(req.params.id);

    res.json({
      success: true,
      message: "Deleted Successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.searchResult = async (req, res) => {

  try {

    const query = req.params.query;

    // Escape special regex characters in the search text
    const safeQuery = query.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

    const conditions = [
      { rollNumber: query },
      { studentName: { $regex: safeQuery, $options: "i" } },
      { examType: { $regex: safeQuery, $options: "i" } },
      { examMonth: { $regex: safeQuery, $options: "i" } },
    ];

    // Allow searching by year, e.g. "2026"
    if (/^\d{4}$/.test(query)) {
      conditions.push({ examYear: Number(query) });
    }

    const results = await Result.find({ $or: conditions }).sort({
      createdAt: -1
    });

    res.json({
      success: true,
      results
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};

exports.getLatestResultNotice = async (req, res) => {
  try {

    const fourDaysAgo = new Date();
    fourDaysAgo.setDate(fourDaysAgo.getDate() - 4);

    const count = await Result.countDocuments({
      createdAt: { $gte: fourDaysAgo }
    });

    res.json({
      success: true,
      showBanner: count > 0
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }
};

exports.uploadExcelResults = async (req, res) => {

  try {

    const workbook = XLSX.readFile(req.file.path);

    const sheet =
      workbook.Sheets[workbook.SheetNames[0]];

    const data =
      XLSX.utils.sheet_to_json(sheet);

    await Result.insertMany(data);

    res.json({
      success: true,
      count: data.length,
      message: "Results uploaded successfully"
    });

  } catch (error) {

    res.status(500).json({
      success: false,
      message: error.message
    });

  }

};