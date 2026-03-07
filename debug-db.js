const { join } = require('path');
const Database = require('better-sqlite3');

const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');
console.log('Database path:', DB_PATH);

try {
  const db = new Database(DB_PATH);
  
  // Check if users table exists
  const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
  console.log('Tables:', tables.map(t => t.name));
  
  // Get all users
  if (tables.some(t => t.name === 'users')) {
    const users = db.prepare('SELECT id, username, email, name, role, status FROM users').all();
    console.log('Users:', users);
  }
  
  db.close();
} catch (error) {
  console.error('Error accessing database:', error);
} 