const { join } = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');

const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');
console.log('Database path:', DB_PATH);

async function testAuth() {
  try {
    const db = new Database(DB_PATH);
    
    // Test users we'll try to authenticate
    const testUsers = [
      { identifier: 'admin_user', password: 'admin123' },
      { identifier: 'admin@example.com', password: 'admin123' },
      { identifier: 'employee_user', password: 'employee123' },
      { identifier: 'employee@example.com', password: 'employee123' }
    ];
    
    for (const testUser of testUsers) {
      console.log(`\nTesting login for ${testUser.identifier}:`);
      
      // Get user by username or email
      let user;
      if (testUser.identifier.includes('@')) {
        user = db.prepare('SELECT * FROM users WHERE email = ?').get(testUser.identifier);
      } else {
        user = db.prepare('SELECT * FROM users WHERE username = ?').get(testUser.identifier);
      }
      
      if (!user) {
        console.log(`- User not found: ${testUser.identifier}`);
        continue;
      }
      
      console.log(`- Found user: ${user.username} (${user.email})`);
      
      // Check if the password is set
      if (!user.password) {
        console.log(`- User has no password set`);
        continue;
      }
      
      // Verify password
      try {
        const isPasswordValid = await bcrypt.compare(testUser.password, user.password);
        console.log(`- Password valid: ${isPasswordValid}`);
        if (!isPasswordValid) {
          console.log(`- Stored password hash: ${user.password.substring(0, 20)}...`);
        }
      } catch (error) {
        console.error(`- Password verification error:`, error.message);
      }
    }
    
    db.close();
  } catch (error) {
    console.error('Error:', error);
  }
}

testAuth(); 