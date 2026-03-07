"use client";

import type { UserRole } from './types';

const SESSION_TOKEN_KEY = 'echoGoSessionToken';
const USER_ROLE_KEY = 'echoGoUserRole';
const USER_EMAIL_KEY = 'echoGoUserEmail';
const USER_USERNAME_KEY = 'echoGoUserUsername';

export interface AuthUser {
  id: string;
  email?: string;
  username?: string;
  role: UserRole;
  token: string;
}

// Generate a cryptographically secure session token
export const generateSessionToken = (length: number = 56): string => {
  const characters = 'ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789-_!@#$%^&*()';
  let token = '';
  const cryptoValues = new Uint32Array(length);
  
  if (typeof window !== 'undefined' && window.crypto) {
    window.crypto.getRandomValues(cryptoValues);
    
    for (let i = 0; i < length; i++) {
      token += characters.charAt(cryptoValues[i] % characters.length);
    }
  } else {
    // Fallback for environments without crypto
    for (let i = 0; i < length; i++) {
      token += characters.charAt(Math.floor(Math.random() * characters.length));
    }
  }
  
  return token;
};

// Set a cookie with the given name, value and expiration days
const setCookie = (name: string, value: string, days: number = 7) => {
  const date = new Date();
  date.setTime(date.getTime() + (days * 24 * 60 * 60 * 1000));
  const expires = `expires=${date.toUTCString()}`;
  // URL encode the value to handle special characters in tokens
  document.cookie = `${name}=${encodeURIComponent(value)}; ${expires}; path=/; SameSite=Strict`;
};

// Delete a cookie by name
const deleteCookie = (name: string) => {
  document.cookie = `${name}=; expires=Thu, 01 Jan 1970 00:00:00 UTC; path=/; SameSite=Strict`;
};

/**
 * Validate session token format without making API call
 * Performs basic validation of the token format only
 */
export const validateSessionToken = (token: string): boolean => {
  // Check if the token exists and has minimum length
  if (!token || token.length < 56) {
    return false;
  }
  
  // Check if the token has valid characters (optional)
  const validCharsRegex = /^[A-Za-z0-9\-_!@#$%^&*()]+$/;
  if (!validCharsRegex.test(token)) {
    return false;
  }
  
  return true;
};

// Sign in user and create session
export const signIn = async (identifier: string, password: string): Promise<AuthUser | null> => {
  try {
    const response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
      },
      body: JSON.stringify({ identifier, password }),
    });

    if (!response.ok) {
      return null;
    }

    const data = await response.json();
    
    if (data.success && data.user) {
      // Store the session token in localStorage and cookie
      localStorage.setItem(SESSION_TOKEN_KEY, data.token);
      setCookie(SESSION_TOKEN_KEY, data.token);
      
      return {
        id: data.user.id,
        email: data.user.email,
        username: data.user.username,
        role: data.user.role,
        token: data.token
      };
    }
    
    return null;
  } catch (error) {
    console.error('Sign in error:', error);
    return null;
  }
};

// Sign out user by removing session token
export const signOut = async (): Promise<boolean> => {
  try {
    // Invalidate token on server
    const token = localStorage.getItem(SESSION_TOKEN_KEY);
    if (token) {
      await fetch('/api/auth/logout', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
      });
    }
    
    // Remove token from localStorage and cookie
    localStorage.removeItem(SESSION_TOKEN_KEY);
    deleteCookie(SESSION_TOKEN_KEY);
    return true;
  } catch (error) {
    console.error('Sign out error:', error);
    return false;
  }
};

// Get current session from API
export const getSession = async (): Promise<AuthUser | null> => {
  try {
    // If we're on the server side, there's no localStorage
    if (typeof window === 'undefined') return null;
    
    const token = localStorage.getItem(SESSION_TOKEN_KEY);
    if (!token) return null;
    
    const response = await fetch('/api/auth/session', {
      headers: {
        'Authorization': `Bearer ${token}`
      }
    });

    if (!response.ok) {
      // If session is invalid, clear token
      if (response.status === 401) {
        localStorage.removeItem(SESSION_TOKEN_KEY);
        deleteCookie(SESSION_TOKEN_KEY);
      }
      return null;
    }

    const data = await response.json();
    if (data.user) {
      return {
        id: data.user.id,
        email: data.user.email,
        username: data.user.username,
        role: data.user.role,
        token
      };
    }
    
    return null;
  } catch (error) {
    console.error('Get session error:', error);
    return null;
  }
};

// Check if current user is admin
export const isAdmin = async (): Promise<boolean> => {
  const session = await getSession();
  return session?.role === 'admin';
};

// Get the current session token
export const getSessionToken = (): string | null => {
  if (typeof window === 'undefined') return null;
  return localStorage.getItem(SESSION_TOKEN_KEY);
};
