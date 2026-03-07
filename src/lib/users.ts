"use client";

import type { User, UserRole } from './types';

const USERS_KEY = 'echoGoUsers';

const generateId = () => `user-${Date.now()}-${Math.random().toString(36).substring(2, 7)}`;

// Initialize with a default admin user if none exists
const initializeMockUsers = () => {
  if (typeof window !== 'undefined' && !localStorage.getItem(USERS_KEY)) {
    const defaultAdmin: User = {
      id: generateId(),
      username: 'admin_user',
      name: 'Default Admin',
      email: 'admin@example.com',
      telegramId: 'admin_tg',
      role: 'admin',
      status: 'active',
      lastLogin: new Date().toISOString(),
    };
    const mockEmployee: User = {
      id: generateId(),
      username: 'employee_user',
      name: 'Default Employee',
      email: 'employee@example.com',
      telegramId: 'employee_tg',
      role: 'employee',
      status: 'active',
      lastLogin: new Date().toISOString(),
    };
    localStorage.setItem(USERS_KEY, JSON.stringify([defaultAdmin, mockEmployee]));
  }
};

if (typeof window !== 'undefined') {
  initializeMockUsers();
}


export const getUsers = (): User[] => {
  if (typeof window === 'undefined') return [];
  const usersJson = localStorage.getItem(USERS_KEY);
  return usersJson ? JSON.parse(usersJson) : [];
};

export const addUser = (userData: Omit<User, 'id' | 'lastLogin' | 'status'>): User => {
  if (typeof window === 'undefined') throw new Error("localStorage not available");
  const users = getUsers();
  const newUser: User = {
    ...userData,
    id: generateId(),
    status: 'active', 
    lastLogin: new Date().toISOString() 
  };
  users.push(newUser);
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return newUser;
};

export const updateUser = (updatedUser: User): User | null => {
  if (typeof window === 'undefined') throw new Error("localStorage not available");
  let users = getUsers();
  const userIndex = users.findIndex(user => user.id === updatedUser.id);
  if (userIndex === -1) return null;

  users[userIndex] = { ...users[userIndex], ...updatedUser };
  localStorage.setItem(USERS_KEY, JSON.stringify(users));
  return users[userIndex];
};

export const deleteUser = (userId: string): boolean => {
  if (typeof window === 'undefined') throw new Error("localStorage not available");
  let users = getUsers();
  const initialLength = users.length;
  users = users.filter(user => user.id !== userId);
  if (users.length < initialLength) {
    localStorage.setItem(USERS_KEY, JSON.stringify(users));
    return true;
  }
  return false;
};

export const resetUserPassword = (userId: string): boolean => {
  // In a real app, this would trigger a backend process.
  // For localStorage mock, we can just log it or update a field if needed.
  console.log(`Password reset requested for user ${userId}. New password would be 'password123' (mock).`);
  // Optionally update user status or add a note
  const user = getUsers().find(u => u.id === userId);
  if (user) {
    // updateUser({ ...user, status: 'needs_pw_reset' }); // Example
    return true;
  }
  return false;
};

export const makeUserAdmin = (userId: string): User | null => {
  const user = getUsers().find(u => u.id === userId);
  if (user) {
    return updateUser({ ...user, role: 'admin' });
  }
  return null;
};
