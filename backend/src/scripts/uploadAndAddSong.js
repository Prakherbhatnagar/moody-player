require('dotenv').config();
const mongoose = require('mongoose');
const fs = require('fs');
const path = require('path');
const ImageKit = require('imagekit');
const songModel = require('../models/song.model');

// Initialize ImageKit
const imagekit = new ImageKit({
    publicKey: process.env.IMAGEKIT_PUBLICKEY,
    privateKey: process.env.IMAGEKIT_PRIVATEKEY,
    urlEndpoint: process.env.IMAGEKIT_URLENDPOINT
});

// Connect to database
mongoose.connect(process.env.MONGODB_URL)
    .then(() => {
        const dbName = mongoose.connection.db.databaseName;
        console.log(`Connected to database: ${dbName}`);
        uploadAndAddSong();
    })
    .catch((err) => {
        console.log("Database connection error:", err);
        process.exit(1);
    });

function uploadFile(filePath) {
    return new Promise((resolve, reject) => {
        // Read file
        fs.readFile(filePath, (err, fileBuffer) => {
            if (err) {
                return reject(err);
            }

            const fileName = path.basename(filePath);
            
            // Upload to ImageKit
            imagekit.upload({
                file: fileBuffer,
                fileName: fileName,
                folder: "moody-player/audio"
            }, (error, result) => {
                if (error) {
                    reject(error);
                } else {
                    resolve(result);
                }
            });
        });
    });
}

async function uploadAndAddSong() {
    const args = process.argv.slice(2);
    
    if (args.length < 4) {
        console.log(`
Usage: node uploadAndAddSong.js <file_path> <title> <artist> <mood>

This script will:
1. Upload your local audio file to ImageKit cloud storage
2. Get the public URL
3. Add the song to the database

Example:
node uploadAndAddSong.js "C:\\Users\\YourName\\Downloads\\song.mp3" "Song Title" "Artist Name" "happy"

Or with npm script:
npm run upload-song "path/to/song.mp3" "Title" "Artist" "happy"

Available moods: happy, sad, angry, neutral, surprised, fearful, disgusted
        `);
        await mongoose.connection.close();
        process.exit(1);
    }

    const [filePath, title, artist, mood] = args;

    try {
        // Check if file exists
        if (!fs.existsSync(filePath)) {
            console.error(`❌ Error: File not found: ${filePath}`);
            console.error(`   Please check the file path and try again.`);
            await mongoose.connection.close();
            process.exit(1);
        }

        console.log(`\n📤 Uploading file: ${filePath}`);
        console.log(`   Title: ${title}`);
        console.log(`   Artist: ${artist}`);
        console.log(`   Mood: ${mood}\n`);

        // Upload file to ImageKit
        const uploadResult = await uploadFile(filePath);
        console.log(`✅ File uploaded successfully!`);
        console.log(`   ImageKit URL: ${uploadResult.url}`);
        console.log(`   File ID: ${uploadResult.fileId}\n`);

        // Add song to database
        console.log(`💾 Adding song to database...`);
        const song = await songModel.create({
            title: title,
            artist: artist,
            audio: uploadResult.url, // Use ImageKit URL
            mood: mood.toLowerCase()
        });

        console.log(`\n✅ Song added successfully to database!`);
        console.log(`   Title: ${song.title}`);
        console.log(`   Artist: ${song.artist}`);
        console.log(`   Audio URL: ${song.audio}`);
        console.log(`   Mood: ${song.mood}`);
        console.log(`   Database ID: ${song._id}`);
        console.log(`\n🎵 Your song is now ready to play!`);

        await mongoose.connection.close();
        process.exit(0);
    } catch (error) {
        console.error("\n❌ Error:", error.message);
        if (error.message.includes('IMAGEKIT')) {
            console.error(`\n⚠️  ImageKit configuration error.`);
            console.error(`   Make sure your .env file has:`);
            console.error(`   - IMAGEKIT_PUBLICKEY`);
            console.error(`   - IMAGEKIT_PRIVATEKEY`);
            console.error(`   - IMAGEKIT_URLENDPOINT`);
        }
        await mongoose.connection.close();
        process.exit(1);
    }
}

