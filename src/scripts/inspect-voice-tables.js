/**
 * Script to inspect the voice_usage_stats and audio_generations tables
 */

const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

// Path to the database file
const dbPath = path.join(__dirname, '..', 'db', 'site_settings.db');
console.log('Database path:', dbPath);

// Check if database exists
if (!fs.existsSync(dbPath)) {
  console.error(`Database file not found at ${dbPath}`);
  process.exit(1);
}

console.log('Database file exists, connecting...');

// Connect to the database
const db = new Database(dbPath);
console.log('Connected to database');

try {
  // Check if tables exist
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('Tables in database:', tables.map(t => t.name).join(', '));
  
  const hasVoiceModels = tables.some(t => t.name === 'voice_models');
  const hasAudioGenerations = tables.some(t => t.name === 'audio_generations');
  const hasVoiceUsageStats = tables.some(t => t.name === 'voice_usage_stats');
  
  console.log('Has voice_models table:', hasVoiceModels);
  console.log('Has audio_generations table:', hasAudioGenerations);
  console.log('Has voice_usage_stats table:', hasVoiceUsageStats);
  
  // Check voice_models table
  if (hasVoiceModels) {
    console.log('\n=== Voice Models ===');
    const modelCount = db.prepare('SELECT COUNT(*) as count FROM voice_models').get();
    console.log(`Total voice models: ${modelCount.count}`);
    
    if (modelCount.count > 0) {
      const models = db.prepare('SELECT * FROM voice_models').all();
      console.log('\nVoice Models:');
      models.forEach(model => {
        console.log(`- ID: ${model.id}`);
        console.log(`  Name: ${model.model_name}`);
        console.log(`  Description: ${model.description || 'N/A'}`);
        console.log(`  ElevenLabs Voice ID: ${model.elevenlabs_voice_id || 'N/A'}`);
        console.log('');
      });
    }
  }

  // Check audio_generations table
  if (hasAudioGenerations) {
    console.log('\n=== Audio Generations ===');
    const audioGenCount = db.prepare('SELECT COUNT(*) as count FROM audio_generations').get();
    console.log(`Total audio generations: ${audioGenCount.count}`);
    
    // Get schema of audio_generations
    console.log('\nAudio Generations Schema:');
    const audioGenSchema = db.prepare('PRAGMA table_info(audio_generations)').all();
    audioGenSchema.forEach(col => {
      console.log(`${col.name} (${col.type})${col.notnull ? ' NOT NULL' : ''}${col.pk ? ' PRIMARY KEY' : ''}`);
    });
    
    if (audioGenCount.count > 0) {
      console.log('\nSample Audio Generations:');
      const sampleAudioGens = db.prepare('SELECT * FROM audio_generations LIMIT 3').all();
      sampleAudioGens.forEach((gen, i) => {
        console.log(`\n[${i+1}] ID: ${gen.id}`);
        console.log(`  User ID: ${gen.user_id}`);
        console.log(`  Model ID: ${gen.model_id}`);
        console.log(`  Status: ${gen.status}`);
        console.log(`  Created At: ${gen.created_at}`);
      });
    }
  }

  // Check voice_usage_stats table
  if (hasVoiceUsageStats) {
    console.log('\n=== Voice Usage Stats ===');
    const usageStatsCount = db.prepare('SELECT COUNT(*) as count FROM voice_usage_stats').get();
    console.log(`Total voice usage stats: ${usageStatsCount.count}`);
    
    // Get schema of voice_usage_stats
    console.log('\nVoice Usage Stats Schema:');
    const usageStatsSchema = db.prepare('PRAGMA table_info(voice_usage_stats)').all();
    usageStatsSchema.forEach(col => {
      console.log(`${col.name} (${col.type})${col.notnull ? ' NOT NULL' : ''}${col.pk ? ' PRIMARY KEY' : ''}`);
    });
    
    // Check for foreign key constraints
    const foreignKeys = db.prepare('PRAGMA foreign_key_list(voice_usage_stats)').all();
    console.log('\nForeign keys on voice_usage_stats:');
    if (foreignKeys.length === 0) {
      console.log('No foreign keys defined');
    } else {
      foreignKeys.forEach(fk => {
        console.log(`- References ${fk.table}(${fk.to}) from column ${fk.from}`);
      });
    }
    
    if (usageStatsCount.count > 0) {
      console.log('\nAll Voice Usage Stats:');
      const allUsageStats = db.prepare('SELECT * FROM voice_usage_stats').all();
      allUsageStats.forEach((stat, i) => {
        console.log(`\n[${i+1}] ID: ${stat.id}`);
        console.log(`  Date: ${stat.date}`);
        console.log(`  Model ID: ${stat.model_id}`);
        console.log(`  Voice ID: ${stat.voice_id}`);
        console.log(`  Usage Count: ${stat.usage_count}`);
        console.log(`  Created At: ${stat.created_at}`);
      });
    }
    
    // Check the relationship between tables
    if (hasVoiceModels) {
      console.log('\n=== Checking Relationships ===');
      
      // Check if model_id in voice_usage_stats matches any voice_models.id
      if (usageStatsCount.count > 0) {
        const checkModelIds = db.prepare(`
          SELECT vus.id, vus.model_id, vm.id as matching_model_id
          FROM voice_usage_stats vus
          LEFT JOIN voice_models vm ON vus.model_id = vm.id
        `).all();
        
        console.log('\nChecking model_id references:');
        checkModelIds.forEach(row => {
          if (row.matching_model_id) {
            console.log(`✅ voice_usage_stats.model_id ${row.model_id} matches a voice_models.id`);
          } else {
            console.log(`❌ voice_usage_stats.model_id ${row.model_id} does NOT match any voice_models.id`);
          }
        });
      }
    }
  }
  
} catch (error) {
  console.error('Error inspecting database:', error);
  console.error('Error stack:', error.stack);
} finally {
  // Close the database connection
  db.close();
  console.log('Database connection closed');
} 