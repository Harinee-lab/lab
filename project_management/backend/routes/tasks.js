const express = require('express');
const Task = require('../models/Task');
const User = require('../models/User');
const { auth, requireRole } = require('../middleware/auth');

const router = express.Router();

router.post('/', auth, requireRole('leader'), async (req, res) => {
  try {
    const { title, description, status, dueDate, assignedTo } = req.body;

    const assignee = await User.findById(assignedTo);
    if (!assignee) return res.status(400).json({ message: 'Assignee not found' });

    const task = await Task.create({
      title,
      description,
      status,
      dueDate,
      assignedTo,
      createdBy: req.user._id
    });

    res.status(201).json(task);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/', auth, async (req, res) => {
  try {
    let filter = {};
    if (req.user.role === 'leader') {
      filter.createdBy = req.user._id;
    } else {
      filter.assignedTo = req.user._id;
    }

    const tasks = await Task.find(filter)
      .populate('assignedTo', 'name email')
      .populate('createdBy', 'name email');

    res.json(tasks);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id', auth, requireRole('leader'), async (req, res) => {
  try {
    const task = await Task.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      req.body,
      { new: true }
    );
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json(task);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.delete('/:id', auth, requireRole('leader'), async (req, res) => {
  try {
    const task = await Task.findOneAndDelete({
      _id: req.params.id,
      createdBy: req.user._id
    });
    if (!task) return res.status(404).json({ message: 'Task not found' });
    res.json({ message: 'Task deleted' });
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/members/list', auth, requireRole('leader'), async (req, res) => {
  try {
    const members = await User.find({ role: 'member' }).select('name email');
    res.json(members);
  } catch (e) {
    console.error(e);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
