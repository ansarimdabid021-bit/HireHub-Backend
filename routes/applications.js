
const express = require("express");
const router = express.Router();
const Application = require("../models/Application");
const multer = require("multer");
const path = require("path");
const fs = require("fs");

// Resume upload folder automatically create karo
const uploadDir = path.join(__dirname, "../uploads/resumes");

if (!fs.existsSync(uploadDir)) {
  fs.mkdirSync(uploadDir, { recursive: true });
}

// Resume file storage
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

// Resume validation: PDF, DOC, DOCX only
const upload = multer({
  storage,
  limits: {
    fileSize: 10 * 1024 * 1024, // 10 MB
  },
  fileFilter: (req, file, cb) => {
    const allowedExtensions = /\.(pdf|doc|docx)$/i;
    const allowedMimeTypes = [
      "application/pdf",
      "application/msword",
      "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    ];

    const validExtension = allowedExtensions.test(file.originalname);
    const validMimeType = allowedMimeTypes.includes(file.mimetype);

    if (validExtension && validMimeType) {
      return cb(null, true);
    }

    cb(new Error("Only PDF, DOC, and DOCX resumes are allowed."));
  },
});

// 1. Submit a job application
router.post("/", (req, res, next) => {
  upload.single("resume")(req, res, (err) => {
    if (err) {
      const isSizeError = err instanceof multer.MulterError &&
        err.code === "LIMIT_FILE_SIZE";

      return res.status(isSizeError ? 413 : 400).json({
        message: isSizeError
          ? "Resume size must not exceed 10 MB."
          : err.message || "Resume upload failed.",
      });
    }

    next();
  });
}, async (req, res) => {
  try {
    // Multer parses multipart/form-data before this point
    const {
      jobId,
      jobTitle,
      company,
      name,
      email,
      phone,
      city,
      linkedinUrl,
      portfolioUrl,
      qualification,
      college,
      passingYear,
      specialization,
      experienceType,
      experienceYears,
      previousCompany,
      noticePeriod,
      skills,
      expectedSalary,
      workMode,
      joiningDate,
      resumeName,
      coverLetter,
      whyHire,
      accuracyConfirmed,
    } = req.body || {};

    // Required field validation
    if (!jobTitle || !name || !email) {
      return res.status(400).json({
        message: "Job title, name and email are required.",
      });
    }

    // Validate job ID format if provided
    if (jobId && !/^[0-9a-fA-F]{24}$/.test(jobId)) {
      return res.status(400).json({
        message: "Invalid job ID.",
      });
    }

    // Prefer the actual uploaded file name
    const uploadedResumeName = req.file
      ? req.file.originalname
      : resumeName || "Not uploaded";

    const application = await Application.create({
      jobId: jobId || undefined,
      jobTitle,
      company: company || "Not specified",
      name,
      email,
      phone,
      city,
      linkedinUrl,
      portfolioUrl,
      qualification,
      college,
      passingYear,
      specialization,
      experienceType,
      experienceYears,
      previousCompany,
      noticePeriod,
      skills,
      expectedSalary,
      workMode,
      joiningDate,
      resumeName: uploadedResumeName,
      coverLetter,
      whyHire,
      accuracyConfirmed:
        accuracyConfirmed === true ||
        accuracyConfirmed === "true" ||
        accuracyConfirmed === "on",
    });

    return res.status(201).json({
      message: "Application submitted successfully",
      application,
    });
  } catch (error) {
    console.error("Submit application error:", error);

    return res.status(500).json({
      message: "Failed to submit application",
      error: error.message,
    });
  }
});

// 2. Get all applications for Admin
router.get("/", async (req, res) => {
  try {
    const applications = await Application.find().sort({
      createdAt: -1,
    });

    return res.json(applications);
  } catch (error) {
    console.error("Fetch applications error:", error);

    return res.status(500).json({
      message: "Failed to fetch applications",
      error: error.message,
    });
  }
});

// 3. Update application status
router.patch("/:id/status", async (req, res) => {
  try {
    const { status } = req.body || {};

    const allowedStatuses = [
      "Pending",
      "Shortlisted",
      "Rejected",
      "Accepted",
    ];

    if (!allowedStatuses.includes(status)) {
      return res.status(400).json({
        message: "Invalid application status",
      });
    }

    if (!/^[0-9a-fA-F]{24}$/.test(req.params.id)) {
      return res.status(400).json({
        message: "Invalid application ID",
      });
    }

    const application = await Application.findByIdAndUpdate(
      req.params.id,
      { status },
      { new: true, runValidators: true }
    );

    if (!application) {
      return res.status(404).json({
        message: "Application not found",
      });
    }

    return res.json({
      message: "Application status updated successfully",
      application,
    });
  } catch (error) {
    console.error("Update application status error:", error);

    return res.status(500).json({
      message: "Failed to update application status",
      error: error.message,
    });
  }
});

module.exports = router;
