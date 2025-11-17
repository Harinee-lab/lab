import mongoose from 'mongoose';

const playlistSchema = new mongoose.Schema(
  {
    user: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    name: { type: String, default: 'My Playlist' },
    songIds: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Song' }]
  },
  { timestamps: true }
);

const Playlist = mongoose.model('Playlist', playlistSchema);

export default Playlist;
