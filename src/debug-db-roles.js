// Debug script to check database users table structure and test role change functions
const Database = require('better-sqlite3');
const path = require('path');
const { join } = require('path');

// Define the database path
const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');

try {
  console.log('Opening database at:', DB_PATH);
  const db = new Database(DB_PATH);

  // Check if users table exists
  const tablesStmt = db.prepare(`
    SELECT name FROM sqlite_master 
    WHERE type='table' AND name='users';
  `);
  const usersTableExists = tablesStmt.get();
  console.log('Users table exists:', !!usersTableExists);

  if (usersTableExists) {
    // Get table structure
    const structureStmt = db.prepare(`PRAGMA table_info(users);`);
    const columns = structureStmt.all();
    console.log('\nUsers Table Structure:');
    console.table(columns);

    // Get first 5 users
    const usersStmt = db.prepare(`SELECT id, username, name, email, role, status FROM users LIMIT 5;`);
    const users = usersStmt.all();
    console.log('\nSample Users:');
    console.table(users);

    // Check direct SQL update for role
    if (users.length > 0) {
      const testUser = users[0];
      console.log(`\nTesting role update for user: ${testUser.username} (${testUser.id})`);
      console.log('Current role:', testUser.role);

      // Update role with direct SQL
      const updateStmt = db.prepare(`UPDATE users SET role = ? WHERE id = ?`);
      const newRole = testUser.role === 'admin' ? 'employee' : 'admin';
      const result = updateStmt.run(newRole, testUser.id);
      console.log('Update result:', result);

      // Verify the change
      const verifyStmt = db.prepare(`SELECT id, username, role FROM users WHERE id = ?`);
      const updatedUser = verifyStmt.get(testUser.id);
      console.log('User after update:', updatedUser);

      // Reset back to original
      updateStmt.run(testUser.role, testUser.id);
      console.log('Role reset to original value');
    }
  }

  // Close the database
  db.close();
  console.log('\nDatabase check completed');
} catch (error) {
  console.error('Error accessing database:', error.message);
} 