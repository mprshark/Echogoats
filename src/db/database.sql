-- Create site_settings table to store application configurations
CREATE TABLE IF NOT EXISTS site_settings (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    key TEXT UNIQUE NOT NULL,
    value TEXT,
    description TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Insert default values for application settings
INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
('app_name', 'EchoGO', 'Application name displayed in the UI');

INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
('maintenance_mode', 'false', 'Flag to enable/disable maintenance mode');

INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
('admin_email', 'admin@example.com', 'Administrator email address');

INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
('elevenlabs_api_key', '', 'ElevenLabs API Key for voice generation');

INSERT OR IGNORE INTO site_settings (key, value, description) VALUES 
('telegram_bot_token', '', 'Telegram Bot Token for integration');

-- Create trigger to update the updated_at timestamp when a row is updated
CREATE TRIGGER IF NOT EXISTS update_site_settings_timestamp 
AFTER UPDATE ON site_settings
BEGIN
    UPDATE site_settings SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Create users table to store user information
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

-- Create trigger to update the updated_at timestamp when a user is updated
CREATE TRIGGER IF NOT EXISTS update_users_timestamp 
AFTER UPDATE ON users
BEGIN
    UPDATE users SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END;

-- Insert default admin and employee users if the table is empty
INSERT OR IGNORE INTO users (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated) 
VALUES ('user-default-admin', 'admin_user', 'Default Admin', 'admin@example.com', 'password123', 'admin_tg', 'admin', 'active', CURRENT_TIMESTAMP, 0);

INSERT OR IGNORE INTO users (id, username, name, email, password, telegram_id, role, status, last_login, total_audio_generated) 
VALUES ('user-default-employee', 'employee_user', 'Default Employee', 'employee@example.com', 'password123', 'employee_tg', 'employee', 'active', CURRENT_TIMESTAMP, 0);

-- Create voice_models table to store voice model information
CREATE TABLE IF NOT EXISTS voice_models (
    id TEXT PRIMARY KEY,
    model_name TEXT NOT NULL,
    description TEXT,
    elevenlabs_voice_id TEXT NOT NULL,
    audio_sample_filename TEXT,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
    updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- Create audio_generations table to store generated audio history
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
);

-- Create trigger to update the updated_at timestamp when a voice model is updated
CREATE TRIGGER IF NOT EXISTS update_voice_models_timestamp 
AFTER UPDATE ON voice_models
BEGIN
    UPDATE voice_models SET updated_at = CURRENT_TIMESTAMP WHERE id = NEW.id;
END; 