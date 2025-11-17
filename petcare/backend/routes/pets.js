import express from 'express';
import Pet from '../models/Pet.js';
import { protect, authorizeRoles } from '../middleware/auth.js';

const router = express.Router();

// Customer: own pets; Staff/Admin: all pets
router.get('/', protect, async (req, res) => {
  try {
    let query = {};
    if (req.user.role === 'customer') {
      query.owner = req.user._id;
    }
    const pets = await Pet.find(query).populate('owner', 'name email role');
    res.json(pets);
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch pets' });
  }
});

// Customer: create pet for self; Admin/Staff: can specify owner
router.post('/', protect, async (req, res) => {
  try {
    const { name, species, breed, age, notes, owner } = req.body;
    const ownerId = req.user.role === 'customer' ? req.user._id : owner || req.user._id;
    const pet = await Pet.create({ owner: ownerId, name, species, breed, age, notes });
    res.status(201).json(pet);
  } catch (err) {
    res.status(400).json({ message: 'Failed to create pet' });
  }
});

// Update pet (owner or staff/admin)
router.put('/:id', protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    if (req.user.role === 'customer' && String(pet.owner) !== String(req.user._id)) {
      return res.status(403).json({ message: 'Not allowed to update this pet' });
    }

    Object.assign(pet, req.body);
    await pet.save();
    res.json(pet);
  } catch (err) {
    res.status(400).json({ message: 'Failed to update pet' });
  }
});

// Delete pet (owner or admin)
router.delete('/:id', protect, async (req, res) => {
  try {
    const pet = await Pet.findById(req.params.id);
    if (!pet) return res.status(404).json({ message: 'Pet not found' });

    if (
      req.user.role === 'customer' && String(pet.owner) !== String(req.user._id) &&
      req.user.role !== 'admin'
    ) {
      return res.status(403).json({ message: 'Not allowed to delete this pet' });
    }

    await pet.deleteOne();
    res.json({ message: 'Pet deleted' });
  } catch (err) {
    res.status(400).json({ message: 'Failed to delete pet' });
  }
});

export default router;
