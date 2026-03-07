/**
 * Script to seed the database with sample voice models and audio generations data
 * 
 * This script will:
 * 1. Check for existing voice models, create some if none exist
 * 2. Generate sample audio generation records for the past 30 days
 */

const Database = require('better-sqlite3');
const { v4: uuidv4 } = require('uuid');
const path = require('path');
const fs = require('fs');

// Path to the database file
const dbPath = path.join(__dirname, '..', 'db', 'site_settings.db');

// Check if database exists
if (!fs.existsSync(dbPath)) {
  console.error(`Database file not found at ${dbPath}`);
  process.exit(1);
}

// Connect to the database
const db = new Database(dbPath);

// Sample voice models to create if none exist
const sampleVoiceModels = [
  { name: 'Celebrity Voice 1', description: 'Professional celebrity voice for narration' },
  { name: 'Custom Voice 7', description: 'Custom trained voice model for business use' },
  { name: 'AI Assistant Voice', description: 'Friendly AI assistant voice' },
  { name: 'News Anchor', description: 'Professional news reading voice' },
  { name: 'Storyteller', description: 'Engaging storytelling voice with emotion' }
];

// Function to ensure voice models exist
function ensureVoiceModelsExist() {
  // Check if voice models already exist
  const existingModels = db.prepare('SELECT COUNT(*) as count FROM voice_models').get();
  
  if (existingModels.count > 0) {
    console.log(`Found ${existingModels.count} existing voice models`);
    return db.prepare('SELECT id, model_name as name FROM voice_models').all();
  }
  
  console.log('No voice models found, creating sample models...');
  
  // Create sample voice models
  const models = [];
  const insertStmt = db.prepare(`
    INSERT INTO voice_models (
      id, model_name, description, elevenlabs_voice_id, audio_sample_filename
    ) VALUES (?, ?, ?, ?, ?)
  `);
  
  sampleVoiceModels.forEach(model => {
    const id = `model-${uuidv4()}`;
    const elevenlabsId = uuidv4();
    
    insertStmt.run(
      id,
      model.name,
      model.description,
      elevenlabsId,
      null
    );
    
    models.push({ id, name: model.name });
  });
  
  console.log(`Created ${models.length} sample voice models`);
  return models;
}

// Function to ensure users exist
function ensureUsersExist() {
  // Check if users already exist
  const existingUsers = db.prepare('SELECT COUNT(*) as count FROM users').get();
  
  if (existingUsers.count > 0) {
    console.log(`Found ${existingUsers.count} existing users`);
    return db.prepare('SELECT id, username FROM users').all();
  }
  
  console.log('No users found. Please run the database initialization script first.');
  process.exit(1);
}

// Function to generate sample audio generations
function generateAudioGenerations(models, users) {
  // First check how many audio generations already exist
  const existingGenerations = db.prepare('SELECT COUNT(*) as count FROM audio_generations').get();
  
  if (existingGenerations.count > 0) {
    console.log(`Found ${existingGenerations.count} existing audio generations`);
    const shouldContinue = process.argv.includes('--force');
    
    if (!shouldContinue) {
      console.log('Audio generations already exist. Use --force to add more sample data.');
      return;
    }
  }
  
  console.log('Generating sample audio generations...');
  
  // Check if the audio_generations table exists and has the expected structure
  const tableInfo = db.prepare("PRAGMA table_info(audio_generations)").all();
  const columns = tableInfo.map(col => col.name);
  
  console.log('Audio generations table columns:', columns);
  
  if (!columns.includes('id') || !columns.includes('model_id') || !columns.includes('user_id')) {
    console.error('Audio generations table does not have the expected structure');
    process.exit(1);
  }
  
  const insertStmt = db.prepare(`
    INSERT INTO audio_generations (
      id, user_id, text, voice_id, model_id, audio_filename, status, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);
  
  const sampleTexts = [
    'Welcome to our new product line!',
    'Thank you for your purchase.',
    'This is a test of the voice generation system.',
    'Breaking news: New features have been added to the platform.',
    'Once upon a time in a digital world...',
    'Please confirm your appointment for tomorrow.',
    'The weather forecast predicts sunny skies.',
    'Congratulations on your recent achievement!'
  ];
  
  // Generate data for the past 30 days
  const today = new Date();
  // Ensure we're using the current year, not a future year
  if (today.getFullYear() > new Date().getFullYear()) {
    today.setFullYear(new Date().getFullYear());
  }
  let generationCount = 0;
  
  // Begin a transaction for better performance
  db.exec('BEGIN TRANSACTION');
  
  try {
    for (let i = 0; i < 30; i++) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      
      // Random number of generations per day (more recent days have more)
      const dailyGenerations = Math.floor(Math.random() * 10) + (30 - i) / 3;
      
      for (let j = 0; j < dailyGenerations; j++) {
        // Randomly select a model (some models are more popular)
        const modelIndex = Math.floor(Math.pow(Math.random(), 1.5) * models.length);
        const model = models[modelIndex >= models.length ? 0 : modelIndex];
        
        // Randomly select a user
        const user = users[Math.floor(Math.random() * users.length)];
        
        // Randomly select a text
        const text = sampleTexts[Math.floor(Math.random() * sampleTexts.length)];
        
        // Generate a timestamp for that day
        const hours = Math.floor(Math.random() * 24);
        const minutes = Math.floor(Math.random() * 60);
        const seconds = Math.floor(Math.random() * 60);
        date.setHours(hours, minutes, seconds);
        
        // Create the audio generation record
        const id = `audio-${uuidv4()}`;
        const voiceId = uuidv4();
        const filename = `${id}.mp3`;
        
        // Debug
        if (j === 0) {
          console.log(`Sample record for day ${i}:`, {
            id,
            userId: user.id,
            text,
            voiceId,
            modelId: model.id,
            filename,
            status: 'completed',
            date: date.toISOString()
          });
        }
        
        insertStmt.run(
          id,
          user.id,
          text,
          voiceId,
          model.id,
          filename,
          'completed',
          date.toISOString()
        );
        
        generationCount++;
      }
    }
    
    // Commit the transaction
    db.exec('COMMIT');
    console.log(`Generated ${generationCount} sample audio generations`);
  } catch (error) {
    // Rollback the transaction on error
    db.exec('ROLLBACK');
    console.error('Error generating audio generations:', error);
    throw error;
  }
}

// Main function
function main() {
  try {
    // Ensure voice models exist
    const models = ensureVoiceModelsExist();
    
    // Ensure users exist
    const users = ensureUsersExist();
    
    // Generate audio generations
    generateAudioGenerations(models, users);
    
    console.log('Sample data generation completed successfully!');
  } catch (error) {
    console.error('Error generating sample data:', error);
    process.exit(1);
  } finally {
    // Close the database connection
    db.close();
  }
}

// Run the main function
main(); 