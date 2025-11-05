require('dotenv').config();
const mongoose = require('mongoose');
const songModel = require('../models/song.model');

// Connect to database
mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        const dbName = mongoose.connection.db.databaseName;
        console.log(`Connected to database: ${dbName}`);
        addSong();
    })
    .catch((err) => {
        console.log("Database connection error:", err);
        process.exit(1);
    });

async function addSong() {
    // Get command line arguments
    const args = process.argv.slice(2);
    
    if (args.length < 4) {
        console.log(`
Usage: node addSong.js <title> <artist> <audio_url> <mood>

Example:
node addSong.js "Song Title" "Artist Name" "https://www.pagaiworld.com/supreme-shubh-mp3-songs" "happy"

Available moods: happy, sad, angry, neutral, surprised, fearful, disgusted
        `);
        await mongoose.connection.close();
        process.exit(1);
    }

    const [title, artist, audio, mood] = args;

    try {
        const song = await songModel.create({
            title: title,
            artist: artist,
            audio: audio,
            mood: mood.toLowerCase()
        });

        console.log("\n✅ Song added successfully!");
        console.log(`Title: ${song.title}`);
        console.log(`Artist: ${song.artist}`);
        console.log(`Audio URL: ${song.audio}`);
        console.log(`Mood: ${song.mood}`);
        console.log(`ID: ${song._id}`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error("❌ Error adding song:", error.message);
        await mongoose.connection.close();
        process.exit(1);
    }
}

