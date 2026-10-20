const mongoose = require("mongoose");

const NoteSchema = new mongoose.Schema({
  boardName: {
    type: String,
    required: true
  },
  className: {
    type: String,
    required: true
  },
  image: {
    type: String,
    default: ""
  },
  pdf: {
    type: String,
    default: ""
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model("Note", NoteSchema);