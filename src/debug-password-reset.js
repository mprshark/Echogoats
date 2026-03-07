// Debug script to test password reset functionality
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');
const path = require('path');
const { join } = require('path');

// Define the database path
const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');

// Helper function to generate a password
function generatePassword() {
  const length = 12;
  const charset = "abcdefghijklmnopqrstuvwxyzABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789!@#$%^&*()-_=+";
  let password = "";
  for (let i = 0; i < length; i++) {
    const randomIndex = Math.floor(Math.random() * charset.length);
    password += charset[randomIndex];
  }
  return password;
}

// Helper function to hash a password
async function hashPassword(password) {
  return await bcrypt.hash(password, 10);
}

async function main() {
  try {
    console.log('Opening database at:', DB_PATH);
    const db = new Database(DB_PATH);

    // Get first user
    const userStmt = db.prepare(`SELECT id, username, name, email, role, status FROM users LIMIT 1;`);
    const user = userStmt.get();
    
    if (!user) {
      console.error('No users found in database');
      return;
    }
    
    console.log('\nTesting password reset for user:', user.username);
    
    try {
      // Generate a new password
      const newPassword = generatePassword();
      console.log('Generated password:', newPassword);
      
      // Hash the password
      const hashedPassword = await hashPassword(newPassword);
      console.log('Password hashed');
      
      // Update the user's password
      const stmt = db.prepare('UPDATE users SET password = ? WHERE id = ?');
      const result = stmt.run(hashedPassword, user.id);
      
      if (result.changes > 0) {
        console.log('Password successfully updated');
        console.log('Changes:', result.changes);
      } else {
        console.error('Failed to update password, no changes made');
      }
    } catch (error) {
      console.error('Error in password reset process:', error.message);
    }

    // Close the database
    db.close();
    console.log('\nPassword reset test completed');
  } catch (error) {
    console.error('Error accessing database:', error.message);
  }
}

// Run the main function
main().catch(console.error); 