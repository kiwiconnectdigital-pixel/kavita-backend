const express = require("express");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

const noteController = require("../controllers/noteController");

const router = express.Router();

// Uploads folder path
const uploadDir = path.join(__dirname, "../uploads");

// Create uploads folder if it doesn't exist
if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Storage configuration
const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, uploadDir);
  },

  filename: (req, file, cb) => {
    const uniqueName =
      Date.now() +
      "-" +
      Math.round(Math.random() * 1e9) +
      path.extname(file.originalname).toLowerCase();

    cb(null, uniqueName);
  },
});

// File validation
const upload = multer({
  storage,

  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
    files: 2,
  },

  fileFilter: (req, file, cb) => {
    // Image validation
    if (file.fieldname === "image") {
      const allowedImages = [
        "image/jpeg",
        "image/png",
        "image/webp",
        "image/gif",
      ];

      if (allowedImages.includes(file.mimetype)) {
        return cb(null, true);
      }

      return cb(
        new Error("Please upload a valid JPG, PNG, WEBP or GIF image")
      );
    }

    // PDF validation
    if (file.fieldname === "pdf") {
      if (
        file.mimetype === "application/pdf" &&
        path.extname(file.originalname).toLowerCase() === ".pdf"
      ) {
        return cb(null, true);
      }

      return cb(new Error("Please upload a valid PDF"));
    }

    return cb(new Error("Unexpected file field"));
  },
});

// Upload image, PDF or both
router.post(
  "/",
  upload.fields([
    { name: "image", maxCount: 1 },
    { name: "pdf", maxCount: 1 },
  ]),
  noteController.createNote
);

// Get all notes
router.get("/", noteController.getNotes);

// Handle upload errors
router.use((err, req, res, next) => {
  if (err instanceof multer.MulterError) {
    if (err.code === "LIMIT_FILE_SIZE") {
      return res.status(400).json({
        success: false,
        message: "Each file must be smaller than 10 MB",
      });
    }

    return res.status(400).json({
      success: false,
      message: err.message,
    });
  }

  if (err) {
    return res.status(400).json({
      success: false,
      message: err.message || "File upload failed",
    });
  }

  next();
});

module.exports = router;