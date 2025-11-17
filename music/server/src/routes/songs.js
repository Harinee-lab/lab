import express from 'express';
import Song from '../models/Song.js';
import { authenticate, authorize } from '../middleware/auth.js';

const router = express.Router();

// Public for logged-in users: list songs
router.get('/', authenticate, async (req, res) => {
  try {
    const songs = await Song.find().sort({ createdAt: -1 });
    res.json(songs);
  } catch (err) {
    console.error('List songs error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin only: create song
router.post('/', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { title, artist, album, durationSeconds } = req.body;
    if (!title || !artist) {
      return res.status(400).json({ message: 'Title and artist are required' });
    }

    const song = await Song.create({
      title,
      artist,
      album,
      durationSeconds,
      createdBy: req.user.id
    });

    res.status(201).json(song);
  } catch (err) {
    console.error('Create song error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin only: delete song
router.delete('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const song = await Song.findByIdAndDelete(id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }
    res.json({ message: 'Song deleted' });
  } catch (err) {
    console.error('Delete song error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Admin only: update song
router.put('/:id', authenticate, authorize('admin'), async (req, res) => {
  try {
    const { id } = req.params;
    const { title, artist, album, durationSeconds } = req.body;

    const song = await Song.findById(id);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    if (title !== undefined) song.title = title;
    if (artist !== undefined) song.artist = artist;
    if (album !== undefined) song.album = album;
    if (durationSeconds !== undefined) song.durationSeconds = durationSeconds;

    await song.save();
    res.json(song);
  } catch (err) {
    console.error('Update song error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
