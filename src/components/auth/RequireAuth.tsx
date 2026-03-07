"use client";

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSession } from '@/lib/auth';
import type { UserRole } from '@/lib/types';

interface RequireAuthProps {
  children: React.ReactNode;
  allowedRoles?: UserRole[];
  redirectTo?: string;
}

/**
 * Component that protects routes requiring authentication
 * Redirects to login page if not authenticated or to unauthorized if not authorized
 */
export default function RequireAuth({ 
  children, 
  allowedRoles = [], 
  redirectTo = '/signin'
}: RequireAuthProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        // Check if there's a session token in localStorage
        const sessionToken = localStorage.getItem('echoGoSessionToken');
        
        if (!sessionToken) {
          router.push(redirectTo);
          return;
        }
        
        // Validate the token by getting the session
        const session = await getSession();
        
        if (!session) {
          router.push(redirectTo);
          return;
        }
        
        // If specific roles are required, check if user has one of those roles
        if (allowedRoles.length > 0 && !allowedRoles.includes(session.role)) {
          router.push('/unauthorized');
          return;
        }
        
        setIsAuthorized(true);
      } catch (error) {
        console.error('Error checking authentication:', error);
        router.push(redirectTo);
      }
    };

    checkAuth();
  }, [router, redirectTo, allowedRoles]);

  // Show nothing while checking authentication
  if (isAuthorized === null) {
    return null;
  }
  
  // Only render children if authorized
  return isAuthorized ? <>{children}</> : null;
} 