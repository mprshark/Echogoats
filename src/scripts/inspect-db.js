/**
 * Script to inspect the database structure
 */

const Database = require('better-sqlite3');
const path = require('path');

// Path to the database file
const dbPath = path.join(__dirname, '..', 'db', 'site_settings.db');

// Connect to the database
const db = new Database(dbPath);

try {
  // Get all tables
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('Tables:', tables.map(t => t.name).join(', '));
  
  // For each table, get its schema
  tables.forEach(table => {
    console.log(`\n=== Schema for ${table.name} ===`);
    const schema = db.prepare(`PRAGMA table_info(${table.name})`).all();
    schema.forEach(col => {
      console.log(`${col.name} (${col.type})${col.notnull ? ' NOT NULL' : ''}${col.pk ? ' PRIMARY KEY' : ''}`);
    });
    
    // Get row count
    const count = db.prepare(`SELECT COUNT(*) as count FROM ${table.name}`).get();
    console.log(`\nRow count: ${count.count}`);
    
    // Get sample data if table has rows
    if (count.count > 0 && table.name !== 'sqlite_sequence') {
      console.log('\nSample data:');
      try {
        const sampleData = db.prepare(`SELECT * FROM ${table.name} LIMIT 2`).all();
        console.log(JSON.stringify(sampleData, null, 2));
      } catch (err) {
        console.log(`Error getting sample data: ${err.message}`);
      }
    }
    console.log('\n' + '-'.repeat(50));
  });
  
  // Check specifically for voice_usage_stats table
  if (tables.some(t => t.name === 'voice_usage_stats')) {
    console.log('\n=== Checking voice_usage_stats table in detail ===');
    // Check if there's any data
    const usageCount = db.prepare('SELECT COUNT(*) as count FROM voice_usage_stats').get();
    console.log(`voice_usage_stats has ${usageCount.count} rows`);
    
    // Check for foreign key constraints
    const foreignKeys = db.prepare('PRAGMA foreign_key_list(voice_usage_stats)').all();
    console.log('\nForeign keys:');
    console.log(JSON.stringify(foreignKeys, null, 2));
    
    // Show all data in voice_usage_stats
    if (usageCount.count > 0) {
      console.log('\nAll data in voice_usage_stats:');
      const allData = db.prepare('SELECT * FROM voice_usage_stats').all();
      console.log(JSON.stringify(allData, null, 2));
    }
  }
  
  // Check audio_generations table
  console.log('\n=== Checking audio_generations table in detail ===');
  const audioGenCount = db.prepare('SELECT COUNT(*) as count FROM audio_generations').get();
  console.log(`audio_generations has ${audioGenCount.count} rows`);
  
  if (audioGenCount.count > 0) {
    console.log('\nSample audio_generations:');
    const sampleData = db.prepare('SELECT * FROM audio_generations LIMIT 3').all();
    console.log(JSON.stringify(sampleData, null, 2));
  }
  
} catch (error) {
  console.error('Error inspecting database:', error);
} finally {
  // Close the database connection
  db.close();
} 