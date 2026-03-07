"use client";

import { useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { getSession, validateSessionToken } from '@/lib/auth';

/**
 * Custom hook to check if a user has a valid session and redirect to their dashboard
 * 
 * @param {boolean} redirectIfAuthenticated - Whether to redirect if authenticated (default: true)
 * @param {string} fallbackPath - Where to redirect if not authenticated (optional)
 */
export function useAuthSession(
  redirectIfAuthenticated: boolean = true,
  fallbackPath?: string
) {
  const router = useRouter();

  useEffect(() => {
    const checkSessionToken = async () => {
      try {
        // Check if there's a session token in localStorage
        const sessionToken = localStorage.getItem('echoGoSessionToken');
        
        if (sessionToken) {
          // First, perform a quick validation of the token format
          const isValidFormat = validateSessionToken(sessionToken);
          
          if (!isValidFormat) {
            // If token format is invalid, clear it and redirect if needed
            localStorage.removeItem('echoGoSessionToken');
            if (fallbackPath) {
              router.push(fallbackPath);
            }
            return;
          }
          
          // If token format is valid, check with the server
          const session = await getSession();
          
          if (session) {
            if (redirectIfAuthenticated) {
              // Redirect to the appropriate dashboard based on user role
              if (session.role === 'admin') {
                router.push('/admin/dashboard');
              } else {
                router.push('/employee/dashboard');
              }
            }
          } else if (fallbackPath) {
            // If session is invalid and a fallback path is provided, redirect there
            router.push(fallbackPath);
          }
        } else if (fallbackPath) {
          // If no token and a fallback path is provided, redirect there
          router.push(fallbackPath);
        }
      } catch (error) {
        console.error('Error checking session token:', error);
        if (fallbackPath) {
          router.push(fallbackPath);
        }
      }
    };

    if (typeof window !== 'undefined') {
      checkSessionToken();
    }
  }, [router, redirectIfAuthenticated, fallbackPath]);
} 