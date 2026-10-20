const Note = require("../models/Note");

// CREATE NOTE — Image or PDF Upload
exports.createNote = async (req, res) => {
  try {
    const { boardName, className } = req.body;

    const imageFile = req.files?.image?.[0];
    const pdfFile = req.files?.pdf?.[0];

    // Validate board and class
    if (!boardName || !className) {
      return res.status(400).json({
        success: false,
        message: "Please select board and class",
      });
    }

    // Validate file
    if (!imageFile && !pdfFile) {
      return res.status(400).json({
        success: false,
        message: "Please upload an image or PDF",
      });
    }

    // Save note in MongoDB
    const note = await Note.create({
      boardName,
      className,

      image: imageFile ? imageFile.filename : "",
      pdf: pdfFile ? pdfFile.filename : "",
    });

    return res.status(201).json({
      success: true,
      message: "Note uploaded successfully",
      note,
    });
  } catch (err) {
    console.error("Create Note Error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to upload note",
      error: err.message,
    });
  }
};

// GET ALL NOTES
exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });

    return res.status(200).json({
      success: true,
      notes,
    });
  } catch (err) {
    console.error("Get Notes Error:", err);

    return res.status(500).json({
      success: false,
      message: "Failed to fetch notes",
      error: err.message,
    });
  }
};