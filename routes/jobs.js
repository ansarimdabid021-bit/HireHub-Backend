
const express = require("express");
const router = express.Router();
const Job = require("../models/Job");

// 1. Get all jobs
router.get("/", async (req, res) => {
  try {
    const jobs = await Job.find().sort({ createdAt: -1 });
    res.json(jobs);
  } catch (error) {
    res.status(500).json({
      message: "Failed to fetch jobs",
      error: error.message,
    });
  }
});

// 2. Get single job by ID
router.get("/:id", async (req, res) => {
  try {
    const job = await Job.findById(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json(job);
  } catch (error) {
    res.status(400).json({
      message: "Invalid job ID",
      error: error.message,
    });
  }
});

// 3. Add a new job
router.post("/", async (req, res) => {
  try {
    const {
      title,
      company,
      location,
      salary,
      description,
      requirements,
      jobType,
      experience,
      responsibilities,
      requiredSkills,
      benefits,
    } = req.body;

    if (!title || !company || !description) {
      return res.status(400).json({
        message: "Title, company and description are required",
      });
    }

    const job = await Job.create({
      title,
      company,
      location,
      salary,
      description,
      requirements,
      jobType,
      experience,
      responsibilities,
      requiredSkills,
      benefits,
    });

    res.status(201).json({
      message: "Job added successfully",
      job,
    });
  } catch (error) {
    res.status(500).json({
      message: "Failed to add job",
      error: error.message,
    });
  }
});

// 4. Update a job
router.put("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndUpdate(
      req.params.id,
      req.body,
      {
        new: true,
        runValidators: true,
      }
    );

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({
      message: "Job updated successfully",
      job,
    });
  } catch (error) {
    res.status(400).json({
      message: "Failed to update job",
      error: error.message,
    });
  }
});

// 5. Delete a job
router.delete("/:id", async (req, res) => {
  try {
    const job = await Job.findByIdAndDelete(req.params.id);

    if (!job) {
      return res.status(404).json({ message: "Job not found" });
    }

    res.json({ message: "Job deleted successfully" });
  } catch (error) {
    res.status(400).json({
      message: "Failed to delete job",
      error: error.message,
    });
  }
});

module.exports = router;
