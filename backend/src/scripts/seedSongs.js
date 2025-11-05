require('dotenv').config();
const mongoose = require('mongoose');
const songModel = require('../models/song.model');

// Connect to database
mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        const dbName = mongoose.connection.db.databaseName;
        console.log(`Connected to database: ${dbName}`);
        seedSongs();
    })
    .catch((err) => {
        console.log("Database connection error:", err);
        process.exit(1);
    });

// Sample songs data - you can modify this array to add your songs
const songsData = [
    // Happy mood songs
    {
        title: "Happy Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/happy1.mp3", // Replace with your actual audio URL
        mood: "happy"
    },
    {
        title: "Happy Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/happy2.mp3",
        mood: "happy"
    },
    
    // Sad mood songs
    {
        title: "Sad Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/sad1.mp3",
        mood: "sad"
    },
    {
        title: "Sad Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/sad2.mp3",
        mood: "sad"
    },
    
    // Angry mood songs
    {
        title: "Angry Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/angry1.mp3",
        mood: "angry"
    },
    {
        title: "Angry Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/angry2.mp3",
        mood: "angry"
    },
    
    // Neutral mood songs
    {
        title: "Neutral Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/neutral1.mp3",
        mood: "neutral"
    },
    {
        title: "Neutral Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/neutral2.mp3",
        mood: "neutral"
    },
    
    // Surprised mood songs
    {
        title: "Surprised Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/surprised1.mp3",
        mood: "surprised"
    },
    {
        title: "Surprised Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/surprised2.mp3",
        mood: "surprised"
    },
    
    // Fearful mood songs
    {
        title: "Fearful Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/fearful1.mp3",
        mood: "fearful"
    },
    {
        title: "Fearful Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/fearful2.mp3",
        mood: "fearful"
    },
    
    // Disgusted mood songs
    {
        title: "Disgusted Song 1",
        artist: "Artist Name",
        audio: "https://example.com/audio/disgusted1.mp3",
        mood: "disgusted"
    },
    {
        title: "Disgusted Song 2",
        artist: "Artist Name",
        audio: "https://example.com/audio/disgusted2.mp3",
        mood: "disgusted"
    }
];

async function seedSongs() {
    try {
        // Clear existing songs (optional - remove this if you want to keep existing songs)
        // await songModel.deleteMany({});
        // console.log("Cleared existing songs");

        // Insert songs
        const insertedSongs = await songModel.insertMany(songsData);
        console.log(`Successfully inserted ${insertedSongs.length} songs into the database!`);
        
        // Display inserted songs
        console.log("\nInserted songs:");
        insertedSongs.forEach((song, index) => {
            console.log(`${index + 1}. ${song.title} by ${song.artist} - Mood: ${song.mood}`);
        });

        // Close database connection
        await mongoose.connection.close();
        console.log("\nDatabase connection closed.");
        process.exit(0);
    } catch (error) {
        console.error("Error inserting songs:", error);
        await mongoose.connection.close();
        process.exit(1);
    }
}

