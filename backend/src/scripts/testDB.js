require('dotenv').config();
const mongoose = require('mongoose');
const songModel = require('../models/song.model');

// Connect to database
mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        const dbName = mongoose.connection.db.databaseName;
        console.log(`✅ Connected to database: ${dbName}\n`);
        testDatabase();
    })
    .catch((err) => {
        console.log("❌ Database connection error:", err.message);
        process.exit(1);
    });

async function testDatabase() {
    try {
        // Count total songs
        const totalSongs = await songModel.countDocuments();
        console.log(`📊 Total songs in database: ${totalSongs}\n`);

        if (totalSongs === 0) {
            console.log("⚠️  No songs found in database. Add some songs using:");
            console.log('   npm run add-song "Song Title" "Artist" "https://audio-url.com/song.mp3" "happy"\n');
            await mongoose.connection.close();
            process.exit(0);
        }

        // Get songs grouped by mood
        const moods = ['happy', 'sad', 'angry', 'neutral', 'surprised', 'fearful', 'disgusted'];
        
        console.log("📋 Songs by mood:");
        console.log("─".repeat(50));
        
        for (const mood of moods) {
            const count = await songModel.countDocuments({ mood: mood });
            if (count > 0) {
                console.log(`\n${mood.toUpperCase()}: ${count} song(s)`);
                const songs = await songModel.find({ mood: mood }).limit(3);
                songs.forEach((song, index) => {
                    console.log(`   ${index + 1}. ${song.title} - ${song.artist}`);
                });
                if (count > 3) {
                    console.log(`   ... and ${count - 3} more`);
                }
            }
        }

        // Show all songs
        console.log("\n" + "─".repeat(50));
        console.log("\n📝 All songs in database:");
        const allSongs = await songModel.find({});
        allSongs.forEach((song, index) => {
            console.log(`\n${index + 1}. ${song.title}`);
            console.log(`   Artist: ${song.artist}`);
            console.log(`   Mood: ${song.mood}`);
            console.log(`   Audio: ${song.audio}`);
            console.log(`   ID: ${song._id}`);
        });

        console.log("\n✅ Database test completed successfully!");
        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error("❌ Error testing database:", error.message);
        await mongoose.connection.close();
        process.exit(1);
    }
}




