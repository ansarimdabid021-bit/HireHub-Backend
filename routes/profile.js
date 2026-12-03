
const express = require("express");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const router = express.Router();

// Verify login token
const authMiddleware = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;

    if (!authHeader || !authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Login required" });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);

    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({
      message: "Invalid or expired token",
    });
  }
};

// Get logged-in user's profile
router.get("/", authMiddleware, async (req, res) => {
  try {
    const user = req.user;

    res.json({
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role,
        phone: user.phone,
        location: user.location,
        course: user.course,
        college: user.college,
        educationStatus: user.educationStatus,
        currentYear: user.currentYear,
        graduationYear: user.graduationYear,
        skills: user.skills,
        experience: user.experience,
        about: user.about,
        profilePhoto: user.profilePhoto,
        resume: user.resume,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    res.status(500).json({ message: "Server error" });
  }
});

// Save or update logged-in user's profile
router.put("/", authMiddleware, async (req, res) => {
  try {
    const {
      phone,
      location,
      course,
      college,
      educationStatus,
      currentYear,
      graduationYear,
      skills,
      experience,
      about,
      profilePhoto,
      resume,
    } = req.body;

    const user = req.user;

    if (phone !== undefined) user.phone = phone;
    if (location !== undefined) user.location = location;
    if (course !== undefined) user.course = course;
    if (college !== undefined) user.college = college;
    if (educationStatus !== undefined) {
      user.educationStatus = educationStatus;
    }
    if (currentYear !== undefined) user.currentYear = currentYear;
    if (graduationYear !== undefined) {
      user.graduationYear = graduationYear;
    }
    if (experience !== undefined) user.experience = experience;
    if (about !== undefined) user.about = about;
    if (profilePhoto !== undefined) user.profilePhoto = profilePhoto;
    if (resume !== undefined) user.resume = resume;

    if (skills !== undefined) {
      if (!Array.isArray(skills)) {
        return res.status(400).json({
          message: "Skills array format mein bhejein",
        });
      }

      user.skills = skills
        .filter((skill) => typeof skill === "string")
        .map((skill) => skill.trim())
        .filter(Boolean);
    }

    const hasProfileDetails = Boolean(
      user.phone ||
      user.location ||
      user.course ||
      user.college ||
      user.educationStatus ||
      user.currentYear ||
      user.graduationYear ||
      user.skills.length ||
      user.experience ||
      user.about ||
      user.profilePhoto ||
      user.resume
    );

    user.profileCompleted = hasProfileDetails;

    await user.save();

    res.json({
      message: "Profile saved successfully",
      profile: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        location: user.location,
        course: user.course,
        college: user.college,
        educationStatus: user.educationStatus,
        currentYear: user.currentYear,
        graduationYear: user.graduationYear,
        skills: user.skills,
        experience: user.experience,
        about: user.about,
        profilePhoto: user.profilePhoto,
        resume: user.resume,
        profileCompleted: user.profileCompleted,
      },
    });
  } catch (error) {
    if (error.name === "ValidationError") {
      return res.status(400).json({
        message: "Invalid profile details",
      });
    }

    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;
