// Script to update the Telegram bot token in the database
const path = require('path');
const Database = require('better-sqlite3');

// Define the database path
const DB_PATH = path.join(process.cwd(), 'src', 'db', 'site_settings.db');

// Open database connection
const db = new Database(DB_PATH);

// Replace this with your actual bot token
const TELEGRAM_BOT_TOKEN = '6548301427:AAELg7Jv_xSs1zKLi1d-Ja-lmhBwsYusHaA'; // Demo token (not real)

// Update the telegram_bot_token in site_settings
try {
  // Check if the setting exists
  const setting = db.prepare('SELECT * FROM site_settings WHERE key = ?').get('telegram_bot_token');
  
  if (setting) {
    // Update existing setting
    const stmt = db.prepare('UPDATE site_settings SET value = ? WHERE key = ?');
    const result = stmt.run(TELEGRAM_BOT_TOKEN, 'telegram_bot_token');
    console.log(`Updated telegram_bot_token setting. Changes: ${result.changes}`);
  } else {
    // Insert new setting
    const stmt = db.prepare('INSERT INTO site_settings (key, value, description) VALUES (?, ?, ?)');
    const result = stmt.run(
      'telegram_bot_token', 
      TELEGRAM_BOT_TOKEN, 
      'Telegram Bot Token for integration'
    );
    console.log(`Inserted new telegram_bot_token setting. ID: ${result.lastInsertRowid}`);
  }
  
  // Verify the token was set
  const updated = db.prepare('SELECT value FROM site_settings WHERE key = ?').get('telegram_bot_token');
  console.log('Current Telegram bot token:', updated.value);
  
} catch (error) {
  console.error('Error updating Telegram bot token:', error);
} finally {
  // Close the database connection
  db.close();
}

console.log('Done! The Telegram bot token has been updated.');
console.log('IMPORTANT: Replace YOUR_TELEGRAM_BOT_TOKEN with your actual token before running this script.'); 