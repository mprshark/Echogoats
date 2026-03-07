const fs = require('fs');
const path = require('path');
const https = require('https');
const { v4: uuidv4 } = require('uuid');

// Create the output directory if it doesn't exist
const outputDir = path.join(process.cwd(), 'public', 'audio', 'generated');
if (!fs.existsSync(outputDir)) {
  fs.mkdirSync(outputDir, { recursive: true });
}

// Configuration
const config = {
  text: "The first move is what sets everything in motion.",
  voiceId: "JBFqnCBsd6RMkjVDRZzb",  // ElevenLabs voice ID
  modelId: "eleven_multilingual_v2",
  apiKey: "sk_cab7322c43100723e15c48bb08ecd0a18fe205bc5b587ac9"
};

// Generate a unique filename (20 characters as requested)
const generateUniqueFilename = () => {
  const uniqueId = uuidv4().replace(/-/g, '').substring(0, 16);
  const timestamp = Date.now().toString(36).substring(0, 4);
  return `gen-${uniqueId}${timestamp}.mp3`;
};

// Save generated audio to database (simulated)
const saveToDatabase = (text, voiceId, modelId, filename) => {
  console.log('Saving to database:');
  console.log({
    text,
    voiceId,
    modelId,
    filename,
    userId: 'user-default-admin', // Mock user ID
    timestamp: new Date().toISOString()
  });
  // In a real implementation, this would save to the database
};

// Function to generate audio from ElevenLabs API
const generateAudio = () => {
  return new Promise((resolve, reject) => {
    const filename = generateUniqueFilename();
    const outputPath = path.join(outputDir, filename);
    
    // Request data
    const requestData = JSON.stringify({
      text: config.text,
      model_id: config.modelId,
      voice_settings: {
        stability: 0.5,
        similarity_boost: 0.75
      }
    });
    
    // Request options
    const options = {
      hostname: "api.elevenlabs.io",
      path: `/v1/text-to-speech/${config.voiceId}?output_format=mp3_44100_128`,
      method: "POST",
      headers: {
        "Xi-Api-Key": config.apiKey,
        "Content-Type": "application/json",
        "Content-Length": Buffer.byteLength(requestData)
      }
    };
    
    // Make the request
    const req = https.request(options, (res) => {
      if (res.statusCode !== 200) {
        reject(new Error(`ElevenLabs API returned status code ${res.statusCode}`));
        return;
      }
      
      // Create write stream for the output file
      const fileStream = fs.createWriteStream(outputPath);
      
      // Pipe the response to the file
      res.pipe(fileStream);
      
      // Handle completion
      fileStream.on('finish', () => {
        fileStream.close();
        console.log(`Audio saved successfully to ${outputPath}`);
        
        // Save to database (simulated)
        saveToDatabase(config.text, config.voiceId, config.modelId, filename);
        
        resolve({
          success: true,
          filename,
          path: outputPath,
          url: `/audio/generated/${filename}`
        });
      });
    });
    
    // Handle errors
    req.on("error", (error) => {
      console.error("Error making request to ElevenLabs API:", error);
      reject(error);
    });
    
    // Send the request
    req.write(requestData);
    req.end();
  });
};

// Execute the script
console.log('Starting audio generation...');
generateAudio()
  .then(result => {
    console.log('Generation successful!');
    console.log(`Audio URL: ${result.url}`);
    // Play the audio (only works in browser)
    console.log(`To preview the audio, open: http://localhost:3000${result.url}`);
  })
  .catch(error => {
    console.error('Generation failed:', error);
  }); 