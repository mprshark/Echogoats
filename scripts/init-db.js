// Script to initialize the SQLite database
const fs = require('fs');
const path = require('path');
const Database = require('better-sqlite3');

// Create the directory if it doesn't exist
const dbDir = path.join(process.cwd(), 'src', 'db');
if (!fs.existsSync(dbDir)) {
  fs.mkdirSync(dbDir, { recursive: true });
  console.log('Created database directory:', dbDir);
}

// Define the database path
const DB_PATH = path.join(process.cwd(), 'src', 'db', 'site_settings.db');
console.log('Database path:', DB_PATH);

// Initialize the database connection
const db = new Database(DB_PATH);
console.log('Database connection initialized');

try {
  // Begin a transaction
  db.exec('BEGIN TRANSACTION');
  
  // Create site_settings table
  console.log('Creating site_settings table...');
  db.exec(`
    CREATE TABLE IF NOT EXISTS site_settings (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      key TEXT UNIQUE NOT NULL,
      value TEXT,
      description TEXT,
      created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
      updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
    )
  `);
  
  // Create site_settings trigger
  console.log('Creating site_settings trigger...');
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS update_site_settings_timestamp 
    AFTER UPDATE ON site_settings
    BEGIN
      UPDATE site_settings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END
  `);
  
  // Insert default site settings
  console.log('Inserting default site settings...');
  const defaultSettings = [
    {
      key: 'app_name',
      value: 'EchoGO',
      description: 'Application name displayed in the UI'
    },
    {
      key: 'maintenance_mode',
      value: 'false',
      description: 'Flag to enable/disable maintenance mode'
    },
    {
      key: 'admin_email',
      value: 'admin@example.com',
      description: 'Administrator email address'
    },
    {
      key: 'elevenlabs_api_key',
      value: '',
      description: 'ElevenLabs API Key for voice generation'
    },
    {
      key: 'telegram_bot_token',
      value: '',
      description: 'Telegram Bot Token for integration'
    }
  ];
  
  const insertSettingStmt = db.prepare(`
    INSERT OR IGNORE INTO site_settings (key, value, description) 
    VALUES (?, ?, ?)
  `);
  
  for (const setting of defaultSettings) {
    insertSettingStmt.run(setting.key, setting.value, setting.description);
  }
  
  // Create users table
  console.log('Creating users table...');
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
    )
  `);

  // Create users trigger
  console.log('Creating users trigger...');
  db.exec(`
    CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
    AFTER UPDATE ON users
    BEGIN
      UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
    END
  `);

  // Insert default users
  console.log('Inserting default users...');
  const defaultUsers = [
    {
      id: 'user-default-admin',
      username: 'admin_user',
      name: 'Default Admin',
      email: 'admin@example.com',
      password: 'password123',
      telegram_id: 'admin_tg',
      role: 'admin'
    },
    {
      id: 'user-default-employee',
      username: 'employee_user',
      name: 'Default Employee',
      email: 'employee@example.com',
      password: 'password123',
      telegram_id: 'employee_tg',
      role: 'employee'
    }
  ];

  const insertUserStmt = db.prepare(`
    INSERT OR IGNORE INTO users 
    (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated) 
    VALUES (?, ?, ?, ?, ?, ?, ?, 'active', CURRENT_TIMESTAMP, 0)
  `);

  for (const user of defaultUsers) {
    insertUserStmt.run(
      user.id,
      user.username,
      user.name,
      user.email,
      user.password,
      user.telegram_id,
      user.role
    );
  }
  
  // Verify site settings
  const siteSettingsRows = db.prepare('SELECT * FROM site_settings').all();
  console.log('Site settings loaded:', siteSettingsRows.length);
  
  // Verify users
  const usersRows = db.prepare('SELECT * FROM users').all();
  console.log('Users loaded:', usersRows.length);
  
  // Commit the transaction
  db.exec('COMMIT');
  console.log('Database initialization complete');
} catch (error) {
  // Rollback in case of error
  db.exec('ROLLBACK');
  console.error('Error initializing database:', error);
  throw error;
} finally {
  // Close the database connection
  db.close();
}