
const mongoose = require("mongoose");

const jobSchema = new mongoose.Schema(
  {
    title: {
      type: String,
      required: true,
      trim: true,
    },

    company: {
      type: String,
      required: true,
      trim: true,
    },

    location: {
      type: String,
      default: "Not specified",
    },

    salary: {
      type: String,
      default: "Not specified",
    },

    description: {
      type: String,
      required: true,
    },

    experience: {
      type: String,
      default: "Not specified",
    },

    responsibilities: {
      type: [String],
      default: [],
    },

    requiredSkills: {
      type: [String],
      default: [],
    },

    benefits: {
      type: [String],
      default: [],
    },

    requirements: {
      type: [String],
      default: [],
    },

    jobType: {
      type: String,
      default: "Full-time",
    },
  },
  { timestamps: true }
);

module.exports = mongoose.model("Job", jobSchema);
