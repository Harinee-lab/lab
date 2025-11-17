import express from "express";
import { Ticket } from "../models/Ticket.js";
import { protect } from "../middleware/auth.js";
import { authorizeRoles } from "../middleware/roles.js";

const router = express.Router();

router.post("/", protect, async (req, res) => {
  try {
    const { title, description, priority } = req.body;

    // Only allow creation by users and admins (agents cannot create)
    if (req.user.role !== "user" && req.user.role !== "admin") {
      return res
        .status(403)
        .json({ message: "Only users and admins can create tickets" });
    }

    const ticket = await Ticket.create({
      title,
      description,
      priority: priority || "medium",
      createdBy: req.user._id
    });
    res.status(201).json(ticket);
  } catch (err) {
    console.error("Create ticket error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/", protect, async (req, res) => {
  try {
    let query = {};

    // Users: only their own tickets
    if (req.user.role === "user") {
      query.createdBy = req.user._id;
    }
    // Agents and admins: can see all tickets (no extra filter)

    const tickets = await Ticket.find(query)
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role")
      .sort({ createdAt: -1 });

    res.json(tickets);
  } catch (err) {
    console.error("Get tickets error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.get("/:id", protect, async (req, res) => {
  try {
    const ticket = await Ticket.findById(req.params.id)
      .populate("createdBy", "name email role")
      .populate("assignedTo", "name email role");
    if (!ticket) return res.status(404).json({ message: "Ticket not found" });
    res.json(ticket);
  } catch (err) {
    console.error("Get ticket error:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put(
  "/:id",
  protect,
  authorizeRoles("admin", "agent"),
  async (req, res) => {
    try {
      const { status, priority, assignedTo } = req.body;

      const ticket = await Ticket.findById(req.params.id);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });

      // Agents: may change status only
      if (req.user.role === "agent") {
        if (status) {
          ticket.status = status;
        }
      }

      // Admins: can change everything
      if (req.user.role === "admin") {
        if (status) ticket.status = status;
        if (priority) ticket.priority = priority;
        if (assignedTo !== undefined) ticket.assignedTo = assignedTo || null;
      }

      await ticket.save();

      const updated = await Ticket.findById(ticket._id)
        .populate("createdBy", "name email role")
        .populate("assignedTo", "name email role");

      res.json(updated);
    } catch (err) {
      console.error("Update ticket error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

router.delete(
  "/:id",
  protect,
  authorizeRoles("admin"),
  async (req, res) => {
    try {
      const ticket = await Ticket.findById(req.params.id);
      if (!ticket) return res.status(404).json({ message: "Ticket not found" });
      await ticket.deleteOne();
      res.json({ message: "Ticket removed" });
    } catch (err) {
      console.error("Delete ticket error:", err);
      res.status(500).json({ message: "Server error" });
    }
  }
);

export default router;
