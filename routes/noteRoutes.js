const express = require("express");
const multer = require("multer");
const noteController = require("../controllers/noteController");

const router = express.Router();

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(null, Date.now() + "-" + file.originalname);
  }
});

const upload = multer({ storage });

router.post(
  "/",
  upload.single("image"),
  noteController.createNote
);

router.get(
  "/",
  noteController.getNotes
);

module.exports = router;