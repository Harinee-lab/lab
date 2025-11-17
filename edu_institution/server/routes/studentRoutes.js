import express from "express";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import { protect, studentOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/courses", protect, studentOnly, async (_req, res) => {
  const courses = await Course.find();
  res.json(courses);
});

router.post("/enroll/:courseId", protect, studentOnly, async (req, res) => {
  try {
    const { courseId } = req.params;
    const existing = await Enrollment.findOne({
      student: req.user._id,
      course: courseId
    });
    if (existing) return res.status(400).json({ message: "Already enrolled" });

    const enrollment = await Enrollment.create({
      student: req.user._id,
      course: courseId
    });
    res.status(201).json(enrollment);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.get("/my-enrollments", protect, studentOnly, async (req, res) => {
  const enrollments = await Enrollment.find({ student: req.user._id })
    .populate("course", "title description");
  res.json(enrollments);
});

export default router;
