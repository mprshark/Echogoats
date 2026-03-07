/**
 * Script to list all voice models from the voice_models table
 */

const Database = require('better-sqlite3');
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

try {
  // Get all voice models
  const models = db.prepare('SELECT * FROM voice_models').all();
  
  if (models.length === 0) {
    console.log('No voice models found in the database.');
  } else {
    console.log(`Found ${models.length} voice models:`);
    console.log('-------------------------------------');
    
    models.forEach((model, index) => {
      console.log(`[${index + 1}] ID: ${model.id}`);
      console.log(`    Name: ${model.model_name}`);
      console.log(`    Description: ${model.description || 'N/A'}`);
      console.log(`    ElevenLabs Voice ID: ${model.elevenlabs_voice_id || 'N/A'}`);
      console.log('-------------------------------------');
    });
    
    // Also print as JSON for easier copying
    console.log('\nJSON format:');
    console.log(JSON.stringify(models, null, 2));
  }
  
  // Check if there are any audio generations
  const generationsCount = db.prepare('SELECT COUNT(*) as count FROM audio_generations').get();
  console.log(`\nTotal audio generations: ${generationsCount.count}`);
  
  // Get a sample of audio generations
  if (generationsCount.count > 0) {
    const generations = db.prepare(`
      SELECT 
        ag.id, 
        ag.model_id, 
        vm.model_name,
        DATE(ag.created_at) as date
      FROM audio_generations ag
      LEFT JOIN voice_models vm ON ag.model_id = vm.id
      LIMIT 5
    `).all();
    
    console.log('\nSample audio generations:');
    console.log('-------------------------------------');
    
    generations.forEach((gen, index) => {
      console.log(`[${index + 1}] ID: ${gen.id}`);
      console.log(`    Model ID: ${gen.model_id}`);
      console.log(`    Model Name: ${gen.model_name || 'Unknown'}`);
      console.log(`    Date: ${gen.date}`);
      console.log('-------------------------------------');
    });
    
    // Also print as JSON for easier copying
    console.log('\nJSON format:');
    console.log(JSON.stringify(generations, null, 2));
  }
  
  // Check for daily usage data
  const dailyUsageQuery = db.prepare(`
    SELECT 
      ag.model_id as modelId,
      vm.model_name as modelName,
      COUNT(*) as count,
      DATE(ag.created_at) as date
    FROM audio_generations ag
    JOIN voice_models vm ON ag.model_id = vm.id
    WHERE ag.status = 'completed'
    GROUP BY ag.model_id, DATE(ag.created_at)
    ORDER BY DATE(ag.created_at) DESC, COUNT(*) DESC
    LIMIT 10
  `);
  
  const dailyUsage = dailyUsageQuery.all();
  
  if (dailyUsage.length > 0) {
    console.log('\nSample daily usage data:');
    console.log('-------------------------------------');
    
    dailyUsage.forEach((usage, index) => {
      console.log(`[${index + 1}] Model: ${usage.modelName}`);
      console.log(`    Date: ${usage.date}`);
      console.log(`    Count: ${usage.count}`);
      console.log('-------------------------------------');
    });
    
    // Also print as JSON for easier copying
    console.log('\nJSON format:');
    console.log(JSON.stringify(dailyUsage, null, 2));
  } else {
    console.log('\nNo daily usage data found.');
  }
  
  // Show database tables
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('\nDatabase tables:');
  console.log(tables.map(t => t.name).join(', '));
  
} catch (error) {
  console.error('Error retrieving voice models:', error);
} finally {
  // Close the database connection
  db.close();
} 