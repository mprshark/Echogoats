'use server';

import { join } from 'path';
import Database from 'better-sqlite3';
import { hash, compare } from 'bcrypt';
import type { User, UserRole } from '@/lib/types';
import { generatePassword } from '@/lib/utils';

// Define the database path
const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');

// Initialize the database connection
const db = new Database(DB_PATH);

// Helper function to generate a unique ID
export async function generateId() {
  return `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
}

// Hash a password with bcrypt
export async function hashPassword(password: string): Promise<string> {
  return await hash(password, 10);
}

// Convert database row to User object
const rowToUser = (row: any): User => ({
  id: row.id,
  username: row.username,
  name: row.name,
  email: row.email,
  telegramId: row.telegram_id,
  role: row.role as UserRole,
  status: row.status as 'active' | 'inactive' | 'suspended',
  lastLogin: row.last_login,
  password: row.password,
  totalAudioGenerated: row.total_audio_generated || 0
});

// Get all users
export async function getUsers(): Promise<User[]> {
  try {
    const stmt = db.prepare('SELECT * FROM users');
    const rows = stmt.all();
    return rows.map(rowToUser);
  } catch (error) {
    console.error('Error fetching users:', error);
    return [];
  }
}

// Get a user by ID
export async function getUserById(id: string): Promise<User | null> {
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE id = ?');
    const row = stmt.get(id);
    return row ? rowToUser(row) : null;
  } catch (error) {
    console.error(`Error fetching user ${id}:`, error);
    return null;
  }
}

// Get a user by username
export async function getUserByUsername(username: string): Promise<User | null> {
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE username = ?');
    const row = stmt.get(username);
    return row ? rowToUser(row) : null;
  } catch (error) {
    console.error(`Error fetching user by username ${username}:`, error);
    return null;
  }
}

// Get a user by email
export async function getUserByEmail(email: string): Promise<User | null> {
  try {
    const stmt = db.prepare('SELECT * FROM users WHERE email = ?');
    const row = stmt.get(email);
    return row ? rowToUser(row) : null;
  } catch (error) {
    console.error(`Error fetching user by email ${email}:`, error);
    return null;
  }
}

// Get a user by either username or email
export async function getUserByIdentifier(identifier: string): Promise<User | null> {
  try {
    // Check if this is an email (contains @)
    const isEmail = identifier.includes('@');

    if (isEmail) {
      return await getUserByEmail(identifier);
    } else {
      return await getUserByUsername(identifier);
    }
  } catch (error) {
    console.error(`Error fetching user by identifier ${identifier}:`, error);
    return null;
  }
}

// Add a new user
export async function addUser(userData: Omit<User, 'id' | 'lastLogin' | 'status'>): Promise<{ user: User | null, password?: string }> {
  try {
    const id = await generateId();
    // Generate a random password if none provided
    const password = userData.password || generatePassword();

    // Hash the password
    const hashedPassword = await hashPassword(password);

    const stmt = db.prepare(`
      INSERT INTO users (id, username, name, email, telegram_id, role, status, password, last_login)
      VALUES (?, ?, ?, ?, ?, ?, 'active', ?, CURRENT_TIMESTAMP)
    `);

    stmt.run(
      id,
      userData.username,
      userData.name,
      userData.email,
      userData.telegramId || null,
      userData.role,
      hashedPassword // Store the hashed password
    );

    const newUser = await getUserById(id);
    return { user: newUser, password: userData.password ? undefined : password };
  } catch (error) {
    console.error('Error adding user:', error);
    return { user: null };
  }
}

// Update a user
export async function updateUser(updatedUser: User): Promise<User | null> {
  try {
    const stmt = db.prepare(`
      UPDATE users
      SET username = ?, name = ?, email = ?, telegram_id = ?, role = ?, status = ?
      WHERE id = ?
    `);

    stmt.run(
      updatedUser.username,
      updatedUser.name,
      updatedUser.email,
      updatedUser.telegramId || null,
      updatedUser.role,
      updatedUser.status,
      updatedUser.id
    );

    return getUserById(updatedUser.id);
  } catch (error) {
    console.error(`Error updating user ${updatedUser.id}:`, error);
    return null;
  }
}

// Delete a user
export async function deleteUser(userId: string): Promise<boolean> {
  try {
    const stmt = db.prepare('DELETE FROM users WHERE id = ?');
    const result = stmt.run(userId);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error deleting user ${userId}:`, error);
    return false;
  }
}

// Reset a user's password (generates a new random password)
export async function resetUserPassword(userId: string): Promise<{ success: boolean, password?: string }> {
  try {
    // First check if user exists
    const user = await getUserById(userId);
    if (!user) {
      console.error(`User with ID ${userId} not found when resetting password`);
      return { success: false };
    }
    
    // Generate a new random password
    const newPassword = generatePassword();
    
    // Hash the password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update the user's password
    const stmt = db.prepare('UPDATE users SET password = ? WHERE id = ?');
    const result = stmt.run(hashedPassword, userId);
    
    if (result.changes > 0) {
      return { success: true, password: newPassword };
    } else {
      console.error(`No changes made for user ${userId} when resetting password`);
      return { success: false };
    }
  } catch (error) {
    console.error(`Error resetting password for user ${userId}:`, error);
    return { success: false };
  }
}

// Change a user's password
export async function changeUserPassword(userId: string, newPassword: string): Promise<boolean> {
  try {
    // First check if user exists
    const user = await getUserById(userId);
    if (!user) {
      console.error(`User with ID ${userId} not found when changing password`);
      return false;
    }
    
    // Hash the new password
    const hashedPassword = await hashPassword(newPassword);
    
    // Update the user's password
    const stmt = db.prepare('UPDATE users SET password = ? WHERE id = ?');
    const result = stmt.run(hashedPassword, userId);
    
    return result.changes > 0;
  } catch (error) {
    console.error(`Error changing password for user ${userId}:`, error);
    return false;
  }
}

// Make a user an admin
export async function makeUserAdmin(userId: string): Promise<User | null> {
  try {
    // First check if user exists
    const user = await getUserById(userId);
    if (!user) {
      console.error(`User with ID ${userId} not found`);
      return null;
    }

    const stmt = db.prepare('UPDATE users SET role = ? WHERE id = ?');
    const result = stmt.run("admin", userId);
    
    if (result.changes > 0) {
      return await getUserById(userId);
    } else {
      console.error(`No changes made for user ${userId} when making admin`);
      return null;
    }
  } catch (error) {
    console.error(`Error making user ${userId} an admin:`, error);
    return null;
  }
}

// Remove admin privileges from a user
export async function removeAdminPrivileges(userId: string): Promise<User | null> {
  try {
    // First check if user exists
    const user = await getUserById(userId);
    if (!user) {
      console.error(`User with ID ${userId} not found`);
      return null;
    }

    const stmt = db.prepare('UPDATE users SET role = ? WHERE id = ?');
    const result = stmt.run("employee", userId);
    
    if (result.changes > 0) {
      return await getUserById(userId);
    } else {
      console.error(`No changes made for user ${userId} when removing admin privileges`);
      return null;
    }
  } catch (error) {
    console.error(`Error removing admin privileges from user ${userId}:`, error);
    return null;
  }
}

// Update a user's last login timestamp
export async function updateUserLastLogin(userId: string): Promise<boolean> {
  try {
    const stmt = db.prepare('UPDATE users SET last_login = CURRENT_TIMESTAMP WHERE id = ?');
    const result = stmt.run(userId);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error updating last login for user ${userId}:`, error);
    return false;
  }
}

// Update a user's total audio generated count
export async function incrementUserAudioCount(userId: string, count: number = 1): Promise<boolean> {
  try {
    const stmt = db.prepare(`
      UPDATE users 
      SET total_audio_generated = COALESCE(total_audio_generated, 0) + ? 
      WHERE id = ?
    `);
    const result = stmt.run(count, userId);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error incrementing audio count for user ${userId}:`, error);
    return false;
  }
} 