const { join } = require('path');
const { existsSync, unlinkSync } = require('fs');
const Database = require('better-sqlite3');
const bcrypt = require('bcrypt');

const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');
console.log('Database path:', DB_PATH);

// Delete existing database files
['', '-shm', '-wal'].forEach(suffix => {
  const file = `${DB_PATH}${suffix}`;
  if (existsSync(file)) {
    try {
      unlinkSync(file);
      console.log(`Deleted ${file}`);
    } catch (error) {
      console.error(`Error deleting ${file}:`, error);
    }
  }
});

async function initDatabase() {
  try {
    // Initialize the database connection
    const db = new Database(DB_PATH);
    
    // Set WAL journal mode
    db.pragma('journal_mode = WAL');
    
    // Create tables
    db.exec(`
      CREATE TABLE IF NOT EXISTS site_settings (
        id INTEGER PRIMARY KEY AUTOINCREMENT,
        key TEXT UNIQUE NOT NULL,
        value TEXT,
        description TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    db.exec(`
      CREATE TABLE IF NOT EXISTS users (
        id TEXT PRIMARY KEY,
        username TEXT UNIQUE NOT NULL,
        name TEXT NOT NULL,
        email TEXT UNIQUE NOT NULL,
        password TEXT,
        telegram_id TEXT,
        role TEXT NOT NULL CHECK(role IN ('admin', 'employee')),
        status TEXT NOT NULL DEFAULT 'active' CHECK(status IN ('active', 'inactive', 'suspended')),
        last_login TIMESTAMP,
        total_audio_generated INTEGER DEFAULT 0,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
      );
    `);
    
    db.exec(`
      CREATE TABLE IF NOT EXISTS user_sessions (
        id TEXT PRIMARY KEY,
        user_id TEXT NOT NULL,
        token TEXT UNIQUE NOT NULL,
        expires_at TIMESTAMP NOT NULL,
        ip_address TEXT,
        user_agent TEXT,
        created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
        FOREIGN KEY (user_id) REFERENCES users(id) ON DELETE CASCADE
      );
    `);
    
    // Insert default users with properly hashed passwords
    const adminPasswordHash = await bcrypt.hash('admin123', 10);
    const employeePasswordHash = await bcrypt.hash('employee123', 10);
    
    console.log('Admin password hash:', adminPasswordHash);
    console.log('Employee password hash:', employeePasswordHash);
    
    db.exec(`
      INSERT INTO users (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated)
      VALUES ('user-default-admin', 'admin_user', 'Default Admin', 'admin@example.com', '${adminPasswordHash}', 'admin_tg', 'admin', 'active', CURRENT_TIMESTAMP, 0);
    `);
    
    db.exec(`
      INSERT INTO users (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated)
      VALUES ('user-default-employee', 'employee_user', 'Default Employee', 'employee@example.com', '${employeePasswordHash}', 'employee_tg', 'employee', 'active', CURRENT_TIMESTAMP, 0);
    `);
    
    // Verify tables and users
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    console.log('Database tables:', tables.map(t => t.name));
    
    const users = db.prepare('SELECT id, username, email, role FROM users').all();
    console.log('Users:', users);
    
    db.close();
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

initDatabase(); 