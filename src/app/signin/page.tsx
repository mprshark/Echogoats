"use client";

import SignInForm from '@/components/auth/SignInForm';
import Link from 'next/link';
import { ArrowLeft } from 'lucide-react';
import { Button } from '@/components/ui/button';
import ThreeJSAnimation from '@/components/landing/ThreeJSAnimation';
import { useEffect, useState } from 'react';
import { useAuthSession } from '@/hooks/use-auth-session';

export default function SignInPage() {
  // Check if user is authenticated and redirect to dashboard if they are
  useAuthSession();
  
  const [isMounted, setIsMounted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [stars, setStars] = useState<Array<{id: number, top: string, left: string, animationDelay: string}>>([]);
  const [networkLines, setNetworkLines] = useState<Array<{id: number, top: string, left: string, width: string, angle: number, delay: string}>>([]);

  useEffect(() => {
    setIsMounted(true);

    // Create stars only on client-side to prevent hydration mismatch
    const starCount = 50;
    const generatedStars = Array.from({ length: starCount }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      animationDelay: `${Math.random() * 3}s`
    }));
    setStars(generatedStars);

    // Create animated network lines for background effect
    const lineCount = 20;
    const generatedLines = Array.from({ length: lineCount }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 100}%`,
      width: `${Math.random() * 200 + 100}px`,
      angle: Math.random() * 360, // 0 to 360 degrees
      delay: `${i * 0.2 + Math.random()}s`
    }));
    setNetworkLines(generatedLines);

    // Set loaded state after a short delay to trigger animations
    const timer = setTimeout(() => {
      setIsLoaded(true);
    }, 300);

    return () => clearTimeout(timer);
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-black text-foreground overflow-hidden">
      {/* Only render stars after client-side mounting */}
      {isMounted && (
        <>
          {/* Static stars */}
          {stars.map(star => (
            <div 
              key={star.id} 
              className="star" 
              style={{ 
                top: star.top, 
                left: star.left,
                animationDelay: star.animationDelay
              }}
            />
          ))}

          {/* Network lines */}
          {networkLines.map(line => (
            <div 
              key={line.id} 
              className="network-line" 
              style={{ 
                top: line.top, 
                left: line.left,
                width: line.width,
                transform: `rotate(${line.angle}deg)`,
                animation: `drawLine 4s ${line.delay} infinite ease-in-out`
              }}
            />
          ))}
        </>
      )}

      {/* Three.js animation */}
      {isMounted && <ThreeJSAnimation />}

      <Button 
        asChild 
        variant="ghost" 
        className={`absolute top-2 sm:top-4 left-2 sm:left-4 z-20 text-white hover:bg-white/10 hover:text-white text-xs sm:text-sm ${isLoaded ? 'animate-fade-in delay-300' : 'opacity-0'}`}
      >
        <Link href="/">
          <ArrowLeft className="mr-1 sm:mr-2 h-3 w-3 sm:h-4 sm:w-4" /> Back to Home
        </Link>
      </Button>

      <div className="z-10 flex flex-col items-center justify-center w-full px-3 sm:px-6 md:px-8 max-w-screen-xl mx-auto">
        <div className="w-full overflow-visible flex justify-center px-2 sm:px-4 md:px-8 lg:px-16 text-center">
          <h1 
            className={`echo-title font-headline text-2xl sm:text-3xl md:text-4xl lg:text-5xl font-bold mb-4 sm:mb-6 md:mb-8 mt-2 sm:mt-4 tracking-wide whitespace-nowrap ${isLoaded ? 'animate-reveal animate-glow-pulse' : ''}`}
            data-text="ECHO BY GOATS"
            style={{ 
              letterSpacing: '0.05em',
              padding: '0 0.05em'
            }}
          >
            ECHO BY GOATS
          </h1>
        </div>
        
        <div className="z-10 w-full max-w-md px-3 sm:px-4">
          <SignInForm isLoaded={isLoaded} />
        </div>
      </div>
      
      <footer className={`z-10 absolute bottom-2 sm:bottom-4 w-full text-center font-body text-xs sm:text-sm text-gray-500 px-4 ${isLoaded ? 'animate-fade-in delay-900' : 'opacity-0'}`}>
        © {new Date().getFullYear()} Echo by Goats. All rights reserved.
      </footer>
    </div>
  );
}
