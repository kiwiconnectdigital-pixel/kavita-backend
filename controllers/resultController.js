const Result = require("../models/Result");
const XLSX = require("xlsx");

exports.createResult = async (req, res) => {
  try {

    const result = await Result.create(req.body);

    res.status(201).json({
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

exports.getResults = async (req, res) => {

  try {

    const results = await Result.find().sort({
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
      { new: true }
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

  const query = req.params.query;

  const results = await Result.find({
    $or: [
      { rollNumber: query },
      {
        studentName: {
          $regex: query,
          $options: "i"
        }
      },
      {
        examName: {
          $regex: query,
          $options: "i"
        }
      }
    ]
  }).sort({ createdAt: -1 });

  res.json({
    success: true,
    results
  });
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