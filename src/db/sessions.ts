'use server';

import { join } from 'path';
import Database from 'better-sqlite3';
import { generateSessionToken } from '@/lib/serverAuth';

// Define the database path
const DB_PATH = join(process.cwd(), 'src', 'db', 'site_settings.db');

// Initialize the database connection
const db = new Database(DB_PATH);

// Helper function to generate a unique ID
export async function generateId() {
  return `session-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;
}

// Session expiration time in seconds (30 days by default)
const SESSION_EXPIRATION = 30 * 24 * 60 * 60; // 30 days in seconds

// Interface for session data
export interface Session {
  id: string;
  userId: string;
  token: string;
  expiresAt: string;
  ipAddress?: string;
  userAgent?: string;
  createdAt: string;
  updatedAt: string;
}

// Convert database row to Session object
const rowToSession = (row: any): Session => ({
  id: row.id,
  userId: row.user_id,
  token: row.token,
  expiresAt: row.expires_at,
  ipAddress: row.ip_address,
  userAgent: row.user_agent,
  createdAt: row.created_at,
  updatedAt: row.updated_at
});

// Create a new session for a user
export async function createSession(
  userId: string,
  options: {
    ipAddress?: string;
    userAgent?: string;
    expirationSeconds?: number;
  } = {}
): Promise<Session | null> {
  try {
    const id = await generateId();
    const token = await generateSessionToken(56);
    const expirationSeconds = options.expirationSeconds || SESSION_EXPIRATION;

    // Calculate expiration date
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + expirationSeconds);

    const stmt = db.prepare(`
      INSERT INTO user_sessions (id, user_id, token, expires_at, ip_address, user_agent)
      VALUES (?, ?, ?, ?, ?, ?)
    `);

    stmt.run(
      id,
      userId,
      token,
      expiresAt.toISOString(),
      options.ipAddress || null,
      options.userAgent || null
    );

    return getSessionById(id);
  } catch (error) {
    console.error('Error creating session:', error);
    return null;
  }
}

// Get a session by ID
export async function getSessionById(id: string): Promise<Session | null> {
  try {
    const stmt = db.prepare('SELECT * FROM user_sessions WHERE id = ?');
    const row = stmt.get(id);
    return row ? rowToSession(row) : null;
  } catch (error) {
    console.error(`Error fetching session ${id}:`, error);
    return null;
  }
}

// Get a session by token
export async function getSessionByToken(token: string): Promise<Session | null> {
  try {
    const stmt = db.prepare('SELECT * FROM user_sessions WHERE token = ?');
    const row = stmt.get(token);
    return row ? rowToSession(row) : null;
  } catch (error) {
    console.error('Error fetching session by token:', error);
    return null;
  }
}

// Get all active sessions for a user
export async function getUserSessions(userId: string): Promise<Session[]> {
  try {
    const stmt = db.prepare('SELECT * FROM user_sessions WHERE user_id = ? AND expires_at > CURRENT_TIMESTAMP');
    const rows = stmt.all(userId);
    return rows.map(rowToSession);
  } catch (error) {
    console.error(`Error fetching sessions for user ${userId}:`, error);
    return [];
  }
}

// Validate a session token (check if it exists and is not expired)
export async function validateSession(token: string): Promise<{ valid: boolean; session: Session | null }> {
  try {
    const session = await getSessionByToken(token);

    if (!session) {
      return { valid: false, session: null };
    }

    const now = new Date();
    const expiresAt = new Date(session.expiresAt);

    if (now > expiresAt) {
      // Session has expired - clean it up
      await deleteSession(session.id);
      return { valid: false, session: null };
    }

    return { valid: true, session };
  } catch (error) {
    console.error('Error validating session:', error);
    return { valid: false, session: null };
  }
}

// Update a session's expiration time
export async function extendSession(id: string, extensionSeconds: number = SESSION_EXPIRATION): Promise<boolean> {
  try {
    const session = await getSessionById(id);
    if (!session) return false;

    // Calculate new expiration date
    const expiresAt = new Date();
    expiresAt.setSeconds(expiresAt.getSeconds() + extensionSeconds);

    const stmt = db.prepare('UPDATE user_sessions SET expires_at = ? WHERE id = ?');
    const result = stmt.run(expiresAt.toISOString(), id);

    return result.changes > 0;
  } catch (error) {
    console.error(`Error extending session ${id}:`, error);
    return false;
  }
}

// Delete a session by ID
export async function deleteSession(id: string): Promise<boolean> {
  try {
    const stmt = db.prepare('DELETE FROM user_sessions WHERE id = ?');
    const result = stmt.run(id);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error deleting session ${id}:`, error);
    return false;
  }
}

// Delete a session by token
export async function deleteSessionByToken(token: string): Promise<boolean> {
  try {
    const stmt = db.prepare('DELETE FROM user_sessions WHERE token = ?');
    const result = stmt.run(token);
    return result.changes > 0;
  } catch (error) {
    console.error('Error deleting session by token:', error);
    return false;
  }
}

// Delete all sessions for a user
export async function deleteUserSessions(userId: string): Promise<boolean> {
  try {
    const stmt = db.prepare('DELETE FROM user_sessions WHERE user_id = ?');
    const result = stmt.run(userId);
    return result.changes > 0;
  } catch (error) {
    console.error(`Error deleting sessions for user ${userId}:`, error);
    return false;
  }
}

// Clean up expired sessions
export async function cleanupExpiredSessions(): Promise<number> {
  try {
    const stmt = db.prepare('DELETE FROM user_sessions WHERE expires_at < CURRENT_TIMESTAMP');

    const result = stmt.run();
    return result.changes;
  } catch (error) {
    console.error('Error cleaning up expired sessions:', error);
    return 0;
  }
} 