import mongoose from 'mongoose';

const { MONGODB_URI, MONGODB_DB } = process.env;

let cachedConnection;
let SongModel;

async function initDbConnection() {
  if (!MONGODB_URI) {
    throw new Error('MONGODB_URI is not set');
  }
  if (!cachedConnection) {
    cachedConnection = await mongoose.connect(MONGODB_URI, {
      dbName: MONGODB_DB || undefined,
    });
  }
  if (!SongModel) {
    const songSchema = new mongoose.Schema(
      {
        title: String,
        artist: String,
        audio: String,
        mood: String,
      },
      { collection: 'songs' }
    );
    SongModel = mongoose.models.song || mongoose.model('song', songSchema);
  }
}

export default async function handler(req, res) {
  try {
    if (req.method !== 'GET') {
      res.status(405).json({ message: 'Method Not Allowed' });
      return;
    }

    await initDbConnection();

    const { mood } = req.query;
    if (!mood) {
      res.status(400).json({ message: 'mood query parameter is required' });
      return;
    }

    const songs = await SongModel.find({ mood }).lean();
    const transformed = songs.map((song) => ({
      id: song._id?.toString?.() || song._id,
      title: song.title,
      artist: song.artist,
      url: song.audio,
      mood: song.mood,
    }));

    res.status(200).json(transformed);
  } catch (err) {
    console.error('API error:', err);
    res.status(500).json({ message: 'Internal Server Error' });
  }
}
