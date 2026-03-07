// Script to update the admin user's credentials for production
const path = require('path');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');

// Define the database path
const DB_PATH = path.join(process.cwd(), 'src', 'db', 'site_settings.db');

// Production admin details
const ADMIN_USERNAME = 'shashank';
const ADMIN_EMAIL = 'vpsillusion@gmail.com';
const ADMIN_PASSWORD = 'greyhatkdo';

async function updateAdminUser() {
  try {
    // Open database connection
    const db = new Database(DB_PATH);
    
    // Hash the admin password
    const passwordHash = await bcrypt.hash(ADMIN_PASSWORD, 10);
    
    console.log('Updating admin user to production settings...');
    
    // Update the default admin user
    const stmt = db.prepare(`
      UPDATE users SET 
        username = ?, 
        email = ?, 
        password = ? 
      WHERE id = 'user-default-admin'
    `);
    
    const result = stmt.run(ADMIN_USERNAME, ADMIN_EMAIL, passwordHash);
    
    if (result.changes > 0) {
      console.log('✅ Admin user updated successfully!');
      
      // Update site settings admin email
      const settingStmt = db.prepare(`
        UPDATE site_settings SET value = ? WHERE key = 'admin_email'
      `);
      
      settingStmt.run(ADMIN_EMAIL);
      console.log('✅ Admin email updated in site settings');
      
      // Verify the update
      const adminUser = db.prepare('SELECT id, username, email, role FROM users WHERE id = ?')
        .get('user-default-admin');
      
      console.log('Updated Admin User:', adminUser);
    } else {
      console.log('⚠️ No changes made. Admin user might not exist.');
    }
    
    // Close the database connection
    db.close();
    
  } catch (error) {
    console.error('Error updating admin user:', error);
  }
}

updateAdminUser()
  .then(() => console.log('Done! The admin user has been updated for production.'))
  .catch(err => console.error('Failed to update admin user:', err)); 