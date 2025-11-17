import express from 'express';
import Playlist from '../models/Playlist.js';
import Song from '../models/Song.js';
import { authenticate } from '../middleware/auth.js';

const router = express.Router();

// Get current user's playlist (single default playlist)
router.get('/', authenticate, async (req, res) => {
  try {
    let playlist = await Playlist.findOne({ user: req.user.id }).populate('songIds');
    if (!playlist) {
      playlist = await Playlist.create({ user: req.user.id, songIds: [] });
      playlist = await playlist.populate('songIds');
    }
    res.json(playlist);
  } catch (err) {
    console.error('Get playlist error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Add song to playlist
router.post('/add', authenticate, async (req, res) => {
  try {
    const { songId } = req.body;
    if (!songId) {
      return res.status(400).json({ message: 'songId is required' });
    }

    const song = await Song.findById(songId);
    if (!song) {
      return res.status(404).json({ message: 'Song not found' });
    }

    let playlist = await Playlist.findOne({ user: req.user.id });
    if (!playlist) {
      playlist = await Playlist.create({ user: req.user.id, songIds: [songId] });
    } else {
      if (!playlist.songIds.includes(songId)) {
        playlist.songIds.push(songId);
        await playlist.save();
      }
    }

    playlist = await playlist.populate('songIds');
    res.json(playlist);
  } catch (err) {
    console.error('Add to playlist error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

// Remove song from playlist
router.post('/remove', authenticate, async (req, res) => {
  try {
    const { songId } = req.body;
    if (!songId) {
      return res.status(400).json({ message: 'songId is required' });
    }

    let playlist = await Playlist.findOne({ user: req.user.id });
    if (!playlist) {
      return res.status(404).json({ message: 'Playlist not found' });
    }

    playlist.songIds = playlist.songIds.filter((id) => id.toString() !== songId);
    await playlist.save();
    playlist = await playlist.populate('songIds');
    res.json(playlist);
  } catch (err) {
    console.error('Remove from playlist error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

export default router;
