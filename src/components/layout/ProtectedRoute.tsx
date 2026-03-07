"use client";

import type { ReactNode } from 'react';
import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getSession } from '@/lib/auth';
import type { UserRole } from '@/lib/types';
import { Skeleton } from '@/components/ui/skeleton';

interface ProtectedRouteProps {
  children: ReactNode;
  allowedRoles: UserRole[];
}

export default function ProtectedRoute({ children, allowedRoles }: ProtectedRouteProps) {
  const router = useRouter();
  const [isAuthorized, setIsAuthorized] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  useEffect(() => {
    const checkAuth = async () => {
      try {
        const session = await getSession();
        
        if (!session) {
          router.replace('/signin');
          return;
        } 
        
        if (!allowedRoles.includes(session.role)) {
          // If role not allowed, redirect to a generic dashboard or home
          router.replace('/signin?error=unauthorized');
          return;
        }
        
        setIsAuthorized(true);
      } catch (error) {
        console.error('Authentication check error:', error);
        router.replace('/signin');
      } finally {
        setIsLoading(false);
      }
    };
    
    checkAuth();
  }, [router, allowedRoles]);

  if (isLoading) {
    return (
      <div className="flex flex-1 items-center justify-center h-full">
        <div className="space-y-4 p-8 w-full max-w-md">
          <Skeleton className="h-12 w-full" />
          <Skeleton className="h-8 w-3/4" />
          <Skeleton className="h-20 w-full" />
          <Skeleton className="h-10 w-1/2" />
        </div>
      </div>
    );
  }

  if (!isAuthorized) {
    // This will be briefly visible if redirection is slow.
    // Loading state should ideally cover this.
    return null; 
  }

  return <>{children}</>;
}
