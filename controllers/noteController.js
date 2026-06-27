const Note = require("../models/Note");

exports.createNote = async (req, res) => {
  try {
    const note = await Note.create({
      boardName: req.body.boardName,
      className: req.body.className,
      image: req.file ? req.file.filename : ""
    });

    res.status(201).json({
      success: true,
      note
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};

exports.getNotes = async (req, res) => {
  try {
    const notes = await Note.find().sort({ createdAt: -1 });

    res.status(200).json({
      success: true,
      notes
    });

  } catch (err) {
    res.status(500).json({
      success: false,
      error: err.message
    });
  }
};