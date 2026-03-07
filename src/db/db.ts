'use server';

import { join } from 'path';
import { readFileSync, existsSync, unlinkSync } from 'fs';
import Database from 'better-sqlite3';
import { hash } from 'bcrypt';

// Define the database path
const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');

// Check if we need to reset the database (due to schema changes)
const FORCE_RESET = false; // Set to false to prevent automatic database reset

// Initialize the database connection
let db: any = null;

// Function to safely reset the database
export async function resetDatabase() {
  try {
    // Close the database connection if it exists
    if (db) {
      db.close();
      db = null;
    }
    
    // Delete the database file if it exists
    if (existsSync(DB_PATH)) {
      console.log('Resetting database...');
      unlinkSync(DB_PATH);
      console.log('Database file deleted for reset');
    }
    
    // Reinitialize the database
    db = new Database(DB_PATH);
    await initDatabase();
    
    return true;
  } catch (error) {
    console.error('Error resetting database:', error);
    // Ensure db is initialized even if reset fails
    if (!db) {
      db = new Database(DB_PATH);
      await initDatabase();
    }
    return false;
  }
}

// Initialize the database (or connect to existing)
if (!db) {
  // Reset if force reset is enabled
  if (FORCE_RESET && existsSync(DB_PATH)) {
    resetDatabase();
  } else {
    // Just connect normally
    db = new Database(DB_PATH);
  }
}

// Define separate statements for tables and triggers
const createSiteSettingsTable = `
CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

const createSiteSettingsTrigger = `
CREATE TRIGGER IF NOT EXISTS update_site_settings_timestamp 
AFTER UPDATE ON site_settings
BEGIN
    UPDATE site_settings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;`;

const createUsersTable = `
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
);`;

const createUsersTrigger = `
CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;`;

const createSessionsTable = `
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
);`;

const createSessionsTrigger = `
CREATE TRIGGER IF NOT EXISTS update_sessions_timestamp 
AFTER UPDATE ON user_sessions
BEGIN
    UPDATE user_sessions SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;`;

// Add index to session token for faster lookups
const createSessionsIndex = `
CREATE INDEX IF NOT EXISTS idx_user_sessions_token ON user_sessions(token);
`;

const createVoiceModelsTable = `
CREATE TABLE IF NOT EXISTS voice_models (
    id TEXT PRIMARY KEY,
    model_name TEXT NOT NULL,
    description TEXT,
    elevenlabs_voice_id TEXT NOT NULL,
    audio_sample_filename TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);`;

const createAudioGenerationsTable = `
CREATE TABLE IF NOT EXISTS audio_generations (
    id TEXT PRIMARY KEY,
    user_id TEXT NOT NULL,
    text TEXT NOT NULL,
    voice_id TEXT NOT NULL,
    model_id TEXT NOT NULL,
    audio_filename TEXT NOT NULL,
    status TEXT DEFAULT 'completed',
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    FOREIGN KEY (user_id) REFERENCES users(id)
);`;

const createVoiceModelsTrigger = `
CREATE TRIGGER IF NOT EXISTS update_voice_models_timestamp 
AFTER UPDATE ON voice_models
BEGIN
    UPDATE voice_models SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;`;

const siteSettingsInserts = [
  `INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
  ('app_name', 'EchoGO', 'Application name displayed in the UI');`,
  
  `INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
  ('maintenance_mode', 'false', 'Flag to enable/disable maintenance mode');`,
  
  `INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
  ('admin_email', 'admin@example.com', 'Administrator email address');`,
  
  `INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
  ('elevenlabs_api_key', '', 'ElevenLabs API Key for voice generation');`,
  
  `INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
  ('telegram_bot_token', '', 'Telegram Bot Token for integration');`
];

// Initialize the database schema
export async function initDatabase() {
  try {
    // Set WAL journal mode first
    db.pragma('journal_mode = WAL');
    
    // Execute table creation statements
    db.exec(createSiteSettingsTable);
    db.exec(createUsersTable);
    db.exec(createSessionsTable);
    db.exec(createVoiceModelsTable);
    db.exec(createAudioGenerationsTable);
    
    // Execute trigger creation statements
    db.exec(createSiteSettingsTrigger);
    db.exec(createUsersTrigger);
    db.exec(createSessionsTrigger);
    db.exec(createVoiceModelsTrigger);
    
    // Create indexes
    db.exec(createSessionsIndex);
    
    // Execute insert statements
    siteSettingsInserts.forEach(insert => db.exec(insert));
    
    // Create default users with hashed passwords
    const adminPasswordHash = await hash('admin123', 10);
    const employeePasswordHash = await hash('employee123', 10);
    
    console.log('Admin password hash:', adminPasswordHash);
    console.log('Employee password hash:', employeePasswordHash);
    
    const usersInserts = [
      `INSERT OR IGNORE INTO users (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated) 
      VALUES ('user-default-admin', 'admin_user', 'Default Admin', 'admin@example.com', '${adminPasswordHash}', 'admin_tg', 'admin', 'active', CURRENT_TIMESTAMP, 0);`,
      
      `INSERT OR IGNORE INTO users (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated) 
      VALUES ('user-default-employee', 'employee_user', 'Default Employee', 'employee@example.com', '${employeePasswordHash}', 'employee_tg', 'employee', 'active', CURRENT_TIMESTAMP, 0);`
    ];
    
    usersInserts.forEach(insert => db.exec(insert));
    
    // Verify tables exist
    const tables = db.prepare("SELECT name FROM sqlite_master WHERE type='table'").all();
    const tableNames = tables.map((t: { name: string }) => t.name).join(', ');
    console.log('Database tables:', tableNames);
    
    console.log('Database initialized successfully');
  } catch (error) {
    console.error('Error initializing database:', error);
  }
}

// Get all settings
export async function getAllSettings() {
  try {
    const stmt = db.prepare('SELECT * FROM site_settings');
    return stmt.all();
  } catch (error) {
    console.error('Error fetching settings:', error);
    return [];
  }
}

// Get a specific setting by key
export async function getSetting(key: string) {
  try {
    const stmt = db.prepare('SELECT * FROM site_settings WHERE key = ?');
    return stmt.get(key);
  } catch (error) {
    console.error(`Error fetching setting ${key}:`, error);
    return null;
  }
}

// Update a setting
export async function updateSetting(key: string, value: string) {
  try {
    const stmt = db.prepare('UPDATE site_settings SET value = ? WHERE key = ?');
    const result = stmt.run(value, key);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error updating setting ${key}:`, error);
    return false;
  }
}

// Add a new setting
export async function addSetting(key: string, value: string, description: string) {
  try {
    const stmt = db.prepare('INSERT INTO site_settings (key, value, description) VALUES (?, ?, ?)');
    const result = stmt.run(key, value, description);
    return result.lastInsertRowid;
  } catch (error) {
    console.error(`Error adding setting ${key}:`, error);
    return null;
  }
}

// Delete a setting
export async function deleteSetting(key: string) {
  try {
    const stmt = db.prepare('DELETE FROM site_settings WHERE key = ?');
    const result = stmt.run(key);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error deleting setting ${key}:`, error);
    return false;
  }
}

// Export the database instance (only for internal use in server components)
export async function getDb() {
  // Initialize the database if not already done
  if (!db) {
    db = new Database(DB_PATH);
    await initDatabase();
  }
  return db;
}

// Initialize the database when this module is imported
initDatabase(); 