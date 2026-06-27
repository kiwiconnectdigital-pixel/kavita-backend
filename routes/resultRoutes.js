const express = require("express");
const multer = require("multer");

const router = express.Router();

const resultController =
require("../controllers/resultController");

const storage = multer.diskStorage({
  destination: (req, file, cb) => {
    cb(null, "uploads/");
  },
  filename: (req, file, cb) => {
    cb(
      null,
      Date.now() + "-" + file.originalname
    );
  }
});

const upload = multer({
  storage
});

router.post(
  "/",
  resultController.createResult
);

router.post(
  "/excel",
  upload.single("file"),
  resultController.uploadExcelResults
);

router.get(
  "/",
  resultController.getResults
);
router.get(
  "/latest-notice",
  resultController.getLatestResultNotice
);
router.get(
  "/:id",
  resultController.getResultById
);

router.put(
  "/:id",
  resultController.updateResult
);

router.delete(
  "/:id",
  resultController.deleteResult
);
router.get("/search/:query", resultController.searchResult);


module.exports = router;