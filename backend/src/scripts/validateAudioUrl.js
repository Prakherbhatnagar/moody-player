require('dotenv').config();

/**
 * Helper script to validate if a URL is a direct audio file
 * Usage: node validateAudioUrl.js <url>
 */

const url = process.argv[2];

if (!url) {
    console.log('Usage: node validateAudioUrl.js <audio-url>');
    console.log('\nExample:');
    console.log('node validateAudioUrl.js "https://example.com/song.mp3"');
    process.exit(1);
}

console.log(`\n🔍 Validating audio URL: ${url}\n`);

// Check if URL ends with audio extension
const audioExtensions = ['.mp3', '.wav', '.ogg', '.m4a', '.aac', '.flac', '.webm'];
const hasAudioExtension = audioExtensions.some(ext => url.toLowerCase().endsWith(ext));

if (hasAudioExtension) {
    console.log('✅ URL appears to be a direct audio file (has audio extension)');
} else {
    console.log('⚠️  URL does not have an audio file extension');
    console.log('   This might not work with the audio player.');
    console.log('   Expected extensions: .mp3, .wav, .ogg, .m4a, .aac, .flac, .webm');
}

// Try to fetch headers (if possible)
const https = require('https');
const http = require('http');

try {
    const urlObj = new URL(url);
    const client = urlObj.protocol === 'https:' ? https : http;
    
    console.log('\n📡 Checking URL headers...');
    
    const req = client.request(url, { method: 'HEAD' }, (res) => {
        const contentType = res.headers['content-type'] || '';
        
        console.log(`   Status: ${res.statusCode}`);
        console.log(`   Content-Type: ${contentType}`);
        
        if (contentType.includes('audio/')) {
            console.log('✅ Content-Type indicates audio file');
        } else if (contentType.includes('text/html')) {
            console.log('❌ Content-Type is HTML - this is NOT a direct audio file');
            console.log('   This URL will NOT work with the audio player.');
        } else {
            console.log('⚠️  Content-Type might not be audio');
        }
        
        if (res.statusCode === 200 && contentType.includes('audio/')) {
            console.log('\n✅ This URL should work with the audio player!');
        } else {
            console.log('\n❌ This URL will likely NOT work with the audio player.');
            console.log('   You need a direct link to an audio file.');
        }
    });
    
    req.on('error', (err) => {
        console.log(`\n⚠️  Could not check URL: ${err.message}`);
        console.log('   Make sure the URL is accessible and try again.');
    });
    
    req.setTimeout(5000, () => {
        req.destroy();
        console.log('\n⏱️  Request timed out');
    });
    
    req.end();
} catch (err) {
    console.log(`\n❌ Invalid URL format: ${err.message}`);
}

