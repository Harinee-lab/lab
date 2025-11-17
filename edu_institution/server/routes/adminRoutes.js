import express from "express";
import Course from "../models/Course.js";
import Enrollment from "../models/Enrollment.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = express.Router();

router.post("/courses", protect, adminOnly, async (req, res) => {
  try {
    const { title, description, subjects } = req.body;
    const course = await Course.create({ title, description, subjects });
    res.status(201).json(course);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.get("/courses", protect, adminOnly, async (_req, res) => {
  const courses = await Course.find();
  res.json(courses);
});

router.put("/courses/:id", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, subjects } = req.body;

    const course = await Course.findByIdAndUpdate(
      id,
      { title, description, subjects },
      { new: true }
    );

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json(course);
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.delete("/courses/:id", protect, adminOnly, async (req, res) => {
  try {
    const { id } = req.params;
    const course = await Course.findByIdAndDelete(id);

    if (!course) {
      return res.status(404).json({ message: "Course not found" });
    }

    res.json({ message: "Course deleted" });
  } catch (err) {
    res.status(500).json({ message: "Server error", error: err.message });
  }
});

router.get("/enrollments", protect, adminOnly, async (_req, res) => {
  const enrollments = await Enrollment.find()
    .populate("student", "name email")
    .populate("course", "title");
  res.json(enrollments);
});

export default router;
