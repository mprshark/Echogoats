"use client";

import Link from 'next/link';
import { Button } from '@/components/ui/button';
import ThreeJSAnimation from '@/components/landing/ThreeJSAnimation';
import { useEffect, useState } from 'react';
import { useAuthSession } from '@/hooks/use-auth-session';

export default function LandingPage() {
  // Check if user is authenticated and redirect to dashboard if they are
  useAuthSession();
  
  const [isMounted, setIsMounted] = useState(false);
  const [isLoaded, setIsLoaded] = useState(false);
  const [showLoader, setShowLoader] = useState(true);
  const [stars, setStars] = useState<Array<{id: number, top: string, left: string, animationDelay: string}>>([]);
  const [shootingStars, setShootingStars] = useState<Array<{id: number, top: string, left: string, animationDelay: string}>>([]);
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

    // Create a few shooting stars
    const generatedShootingStars = Array.from({ length: 3 }, (_, i) => ({
      id: i,
      top: `${Math.random() * 70}%`,
      left: `${Math.random() * 70}%`,
      animationDelay: `${i * 3 + Math.random() * 5}s`
    }));
    setShootingStars(generatedShootingStars);

    // Create animated network lines for background effect
    const lineCount = 15;
    const generatedLines = Array.from({ length: lineCount }, (_, i) => ({
      id: i,
      top: `${Math.random() * 100}%`,
      left: `${Math.random() * 40}%`,
      width: `${Math.random() * 200 + 100}px`,
      angle: Math.random() * 60 - 30, // -30 to 30 degrees
      delay: `${i * 0.2 + Math.random()}s`
    }));
    setNetworkLines(generatedLines);

    // Hide loader after 2.5 seconds
    const loaderTimer = setTimeout(() => {
      setShowLoader(false);
    }, 2500);

    // Set loaded state after a short delay to trigger animations
    const contentTimer = setTimeout(() => {
      setIsLoaded(true);
    }, 3000);

    return () => {
      clearTimeout(loaderTimer);
      clearTimeout(contentTimer);
    };
  }, []);

  return (
    <div className="relative flex flex-col items-center justify-center min-h-screen w-full bg-black text-foreground overflow-hidden">
      {/* Loading animation */}
      {showLoader && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black">
          <div className="relative w-20 sm:w-24 h-20 sm:h-24">
            <div className="absolute w-full h-full border-3 sm:border-4 border-t-transparent border-blue-400 rounded-full animate-spin"></div>
            <div className="absolute w-full h-full flex items-center justify-center">
              <span className="text-white text-lg sm:text-xl font-headline">E</span>
            </div>
            <div className="absolute top-0 left-0 w-full h-full border-3 sm:border-4 border-blue-400 rounded-full opacity-20"></div>
            <div className="absolute inset-0 flex items-center justify-center">
              <div className="w-2 h-2 sm:w-3 sm:h-3 bg-blue-400 rounded-full animate-pulse"></div>
            </div>
          </div>
        </div>
      )}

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

          {/* Shooting stars */}
          {shootingStars.map(star => (
            <div 
              key={star.id} 
              className="shooting-star" 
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
      
      <main className="z-10 flex flex-col items-center justify-center text-center px-3 sm:px-6 md:px-8 w-full max-w-screen-xl mx-auto">
        <div className="w-full overflow-visible flex justify-center px-2 sm:px-4 md:px-8 lg:px-16">
          <h1 
            className={`echo-title font-headline text-4xl sm:text-5xl md:text-6xl lg:text-7xl xl:text-8xl font-bold mb-4 sm:mb-6 md:mb-8 tracking-wide whitespace-nowrap ${isLoaded ? 'animate-reveal animate-glow-pulse' : ''}`}
            data-text="ECHO BY GOATS"
            style={{ 
              letterSpacing: '0.05em',
              padding: '0 0.05em'
            }}
          >
            ECHO BY GOATS
          </h1>
        </div>
        <p className={`echo-subtitle font-body text-base sm:text-lg md:text-xl lg:text-2xl mb-8 sm:mb-10 md:mb-12 max-w-xs sm:max-w-md md:max-w-2xl px-4 ${isLoaded ? 'animate-slide-up delay-500' : ''}`}>
          Experience the next generation of storytelling
        </p>
        <Link href="/signin" passHref>
          <Button 
            size="lg" 
            className={`sign-in-button px-6 sm:px-8 md:px-12 py-4 sm:py-5 md:py-6 text-sm sm:text-base md:text-lg ${isLoaded ? 'animate-scale-in delay-700' : ''}`}
          >
            Sign In
          </Button>
        </Link>
      </main>
      <footer className={`z-10 absolute bottom-2 sm:bottom-4 w-full text-center font-body text-xs sm:text-sm text-gray-500 px-4 ${isLoaded ? 'animate-fade-in delay-900' : 'opacity-0'}`}>
        © {new Date().getFullYear()} Echo by Goats. All rights reserved.
      </footer>
    </div>
  );
}
