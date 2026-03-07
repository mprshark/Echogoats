/**
 * Script to demonstrate the authentication flow using the echoGoSessionToken
 * 
 * This script simulates:
 * 1. Getting a token from localStorage
 * 2. Using the token to retrieve user information
 * 3. Using that user information to send something to the user's Telegram
 */
const path = require('path');
const Database = require('better-sqlite3');
const fetch = require('node-fetch');

// Define the database path
const DB_PATH = path.join(process.cwd(), 'src', 'db', 'site_settings.db');

// Open database connection
const db = new Database(DB_PATH);

// Function to get a valid session token
function getValidSessionToken() {
  try {
    // Get a valid session from the database (one that hasn't expired)
    const session = db.prepare(`
      SELECT * FROM user_sessions 
      WHERE expires_at > CURRENT_TIMESTAMP 
      LIMIT 1
    `).get();
    
    if (!session) {
      console.error('No valid session found in the database');
      console.log('Creating a new session...');
      return createNewSession();
    }
    
    return session.token;
  } catch (error) {
    console.error('Error getting valid session token:', error);
    process.exit(1);
  }
}

// Function to create a new session if needed
function createNewSession() {
  try {
    // Get an admin user to create a session for
    const user = db.prepare(`
      SELECT * FROM users 
      WHERE role = 'admin' AND status = 'active'
      LIMIT 1
    `).get();
    
    if (!user) {
      console.error('No active admin user found in the database');
      process.exit(1);
    }
    
    // Generate a random token (simplified version)
    const token = `session-${Date.now()}-${Math.random().toString(36).substring(2, 9)}`;
    
    // Calculate expiration (30 days from now)
    const expiresAt = new Date();
    expiresAt.setDate(expiresAt.getDate() + 30);
    
    // Create a new session
    db.prepare(`
      INSERT INTO user_sessions (id, user_id, token, expires_at)
      VALUES (?, ?, ?, ?)
    `).run(
      `session-${Date.now()}`,
      user.id,
      token,
      expiresAt.toISOString()
    );
    
    console.log(`Created new session for user: ${user.username}`);
    return token;
  } catch (error) {
    console.error('Error creating new session:', error);
    process.exit(1);
  }
}

// Function to get user info from token
async function getUserInfoFromToken(token) {
  try {
    // Simulate the API call locally
    const session = db.prepare('SELECT * FROM user_sessions WHERE token = ?').get(token);
    
    if (!session) {
      console.error('Invalid session token');
      process.exit(1);
    }
    
    const user = db.prepare('SELECT * FROM users WHERE id = ?').get(session.user_id);
    
    if (!user) {
      console.error('User not found');
      process.exit(1);
    }
    
    // Return user info (excluding sensitive data)
    return {
      id: user.id,
      username: user.username,
      name: user.name,
      email: user.email,
      telegramId: user.telegram_id,
      role: user.role,
      status: user.status
    };
  } catch (error) {
    console.error('Error getting user info:', error);
    process.exit(1);
  }
}

// Main function
async function main() {
  try {
    console.log('=== Echo of Goats - Authentication Flow Demo ===');
    
    // Step 1: Get a token (simulating retrieval from localStorage)
    const token = getValidSessionToken();
    console.log('\n1. Token retrieved from "localStorage":', token);
    
    // Step 2: Get user info from token
    const user = await getUserInfoFromToken(token);
    console.log('\n2. User info retrieved from token:');
    console.log(JSON.stringify(user, null, 2));
    
    // Step 3: Check if user has a Telegram ID
    if (!user.telegramId) {
      console.log('\n3. User does not have a Telegram ID configured');
      console.log('   To add a Telegram ID, run: node src/scripts/update-user-telegram.js');
    } else {
      console.log(`\n3. User has Telegram ID: ${user.telegramId}`);
      console.log('   Ready to send messages to Telegram!');
      
      // Simulate sending something to Telegram
      console.log('\n4. Sending a test message to Telegram...');
      console.log('   (This is a simulation, no actual message is sent)');
      console.log(`   Would send to chat ID: ${user.telegramId}`);
    }
    
  } catch (error) {
    console.error('Unexpected error:', error);
  } finally {
    // Close database connection
    db.close();
  }
}

// Run the main function
main(); 