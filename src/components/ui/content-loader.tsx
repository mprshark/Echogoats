import React, { useState, useEffect } from 'react';
import { cn } from '@/lib/utils';
import { Skeleton } from '@/components/ui/skeleton';

interface ContentLoaderProps {
  isLoading: boolean;
  children: React.ReactNode;
  className?: string;
  skeleton?: React.ReactNode;
  delay?: number;
  skeletonClassName?: string; 
}

export function ContentLoader({
  isLoading,
  children,
  className,
  skeleton,
  delay = 100,
  skeletonClassName,
}: ContentLoaderProps) {
  const [contentLoaded, setContentLoaded] = useState(!isLoading);

  useEffect(() => {
    if (!isLoading) {
      // Small delay to ensure smooth transition
      const timer = setTimeout(() => {
        setContentLoaded(true);
      }, delay);
      return () => clearTimeout(timer);
    } else {
      setContentLoaded(false);
    }
  }, [isLoading, delay]);

  return (
    <>
      {isLoading && (
        <div className={cn('animate-skeleton-fade', skeletonClassName)}>
          {skeleton || <DefaultSkeleton />}
        </div>
      )}
      
      {!isLoading && (
        <div className={cn(
          'transition-opacity duration-300',
          contentLoaded ? 'animate-skeleton-fade' : 'opacity-0',
          className
        )}>
          {children}
        </div>
      )}
    </>
  );
}

function DefaultSkeleton() {
  return (
    <div className="space-y-4">
      <div className="relative overflow-hidden rounded-md">
        <Skeleton className="h-8 w-1/3" />
        <div className="absolute inset-0 skeleton-pulse" />
      </div>
      
      <div className="space-y-2">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="relative overflow-hidden rounded-md">
            <Skeleton className="h-4 w-full" />
            <div className="absolute inset-0 skeleton-pulse" />
          </div>
        ))}
      </div>
      
      <div className="relative overflow-hidden rounded-md">
        <Skeleton className="h-32 w-full" />
        <div className="absolute inset-0 skeleton-pulse" />
      </div>
    </div>
  );
} 