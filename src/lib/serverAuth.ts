'use server';

import crypto from 'crypto';
import { headers } from 'next/headers';
import { validateSession } from '@/db/sessions';
import { getUserById } from '@/db/users';
import type { UserRole } from './types';

// Generate a cryptographically secure session token on the server
export async function generateSessionToken(length: number = 56): Promise<string> {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_!@#$%^&*()';
  let token = '';
  
  // Use Node.js crypto module for generating random values
  const randomBytes = crypto.randomBytes(length);
  
  for (let i = 0; i < length; i++) {
    token += characters.charAt(randomBytes[i] % characters.length);
  }
  
  return token;
}

// Get the current user session and role for server-side API routes
export async function getUserSessionAndRole() {
  try {
    // Get the session token from the Authorization header
    const headersList = await headers();
    const authHeader = headersList.get('Authorization');
    let sessionToken = null;
    
    if (authHeader && authHeader.startsWith('Bearer ')) {
      sessionToken = authHeader.substring(7).trim();
    } else {
      // Try to get the token from cookie header
      const cookieHeader = headersList.get('cookie') || '';
      const cookies = parseCookies(cookieHeader);
      sessionToken = cookies['echoGoSessionToken'] || null;
    }
    
    // If no token found, return null
    if (!sessionToken) {
      return { user: null, role: null };
    }
    
    // Validate the session
    const { valid, session } = await validateSession(sessionToken);
    
    if (!valid || !session) {
      console.error(`Session validation failed for token: ${sessionToken.substring(0, 10)}...`);
      return { user: null, role: null };
    }
    
    // Get the user
    const user = await getUserById(session.userId);
    
    if (!user) {
      console.error(`User not found for session userId: ${session.userId}`);
      return { user: null, role: null };
    }
    
    // Return user and role
    return { 
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        name: user.name
      }, 
      role: user.role as UserRole 
    };
  } catch (error) {
    console.error('Error getting user session and role:', error);
    return { user: null, role: null };
  }
}

// Helper function to parse cookies from header
function parseCookies(cookieHeader: string) {
  const cookies: Record<string, string> = {};
  
  if (!cookieHeader) return cookies;
  
  cookieHeader.split(';').forEach(cookie => {
    const parts = cookie.split('=');
    if (parts.length >= 2) {
      const name = parts[0].trim();
      // URL decode the value to handle special characters in tokens
      const value = decodeURIComponent(parts.slice(1).join('=').trim());
      cookies[name] = value;
    }
  });
  
  return cookies;
} 