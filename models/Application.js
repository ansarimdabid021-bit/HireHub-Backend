
const mongoose = require("mongoose");

const applicationSchema = new mongoose.Schema(
  {
    // Job details
    jobId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Job",
      required: false,
    },
    jobTitle: {
      type: String,
      required: true,
      trim: true,
    },
    company: {
      type: String,
      default: "Not specified",
      trim: true,
    },

    // Applicant's basic details
    name: {
      type: String,
      required: true,
      trim: true,
    },
    email: {
      type: String,
      required: true,
      trim: true,
      lowercase: true,
    },
    phone: {
      type: String,
      default: "",
      trim: true,
    },
    city: {
      type: String,
      default: "",
      trim: true,
    },
    linkedinUrl: {
      type: String,
      default: "",
      trim: true,
    },
    portfolioUrl: {
      type: String,
      default: "",
      trim: true,
    },

    // Education details
    qualification: {
      type: String,
      default: "",
      trim: true,
    },
    college: {
      type: String,
      default: "",
      trim: true,
    },
    passingYear: {
      type: String,
      default: "",
      trim: true,
    },
    specialization: {
      type: String,
      default: "",
      trim: true,
    },

    // Experience details
    experienceType: {
      type: String,
      default: "Fresher",
      trim: true,
    },
    experienceYears: {
      type: String,
      default: "",
      trim: true,
    },
    previousCompany: {
      type: String,
      default: "",
      trim: true,
    },
    noticePeriod: {
      type: String,
      default: "",
      trim: true,
    },
    skills: {
      type: String,
      default: "",
      trim: true,
    },

    // Job preferences
    expectedSalary: {
      type: String,
      default: "",
      trim: true,
    },
    workMode: {
      type: String,
      default: "",
      trim: true,
    },
    joiningDate: {
      type: String,
      default: "",
      trim: true,
    },

    // Resume and application answers
    resumeName: {
      type: String,
      default: "Not uploaded",
    },
    coverLetter: {
      type: String,
      default: "",
      trim: true,
    },
    whyHire: {
      type: String,
      default: "",
      trim: true,
    },
    accuracyConfirmed: {
      type: Boolean,
      default: false,
    },

    // Application status
    status: {
      type: String,
      enum: ["Pending", "Shortlisted", "Rejected", "Accepted"],
      default: "Pending",
    },
    appliedAt: {
      type: Date,
      default: Date.now,
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Application", applicationSchema);
