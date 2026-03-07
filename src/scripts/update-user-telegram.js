// Script to update a user's Telegram ID in the database
const path = require('path');
const Database = require('better-sqlite3');

// Define the database path
const DB_PATH = path.join(process.cwd(), 'src', 'db', 'site_settings.db');

// Open database connection
const db = new Database(DB_PATH);

// Replace these with actual values
const USERNAME = 'admin_user'; // Username to update
const TELEGRAM_ID = '123456789'; // Telegram chat ID to set

// Update the user's Telegram ID
try {
  // Check if the user exists
  const user = db.prepare('SELECT * FROM users WHERE username = ?').get(USERNAME);
  
  if (!user) {
    console.error(`User not found: ${USERNAME}`);
    process.exit(1);
  }
  
  // Update the Telegram ID
  const stmt = db.prepare('UPDATE users SET telegram_id = ? WHERE username = ?');
  const result = stmt.run(TELEGRAM_ID, USERNAME);
  
  if (result.changes > 0) {
    console.log(`Updated Telegram ID for user ${USERNAME} to ${TELEGRAM_ID}`);
  } else {
    console.log(`No changes made. User ${USERNAME} already has Telegram ID ${TELEGRAM_ID}`);
  }
  
  // Verify the update
  const updated = db.prepare('SELECT username, telegram_id FROM users WHERE username = ?').get(USERNAME);
  console.log('User information:', updated);
  
} catch (error) {
  console.error('Error updating user Telegram ID:', error);
} finally {
  // Close the database connection
  db.close();
}

console.log('Done! The user\'s Telegram ID has been updated.');
console.log('IMPORTANT: Replace the USERNAME and TELEGRAM_ID with actual values before running this script.'); 