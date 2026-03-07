"use client";

import type { ReactNode } from 'react';
import { Button } from '@/components/ui/button';
import { Sheet, SheetContent, SheetTrigger, SheetTitle, SheetClose } from '@/components/ui/sheet';
import { Menu as MenuIcon } from 'lucide-react';
import Link from 'next/link';
import LogoIcon from '@/components/icons/LogoIcon';
import { useState } from 'react';
import { VisuallyHidden } from '@/components/ui/visually-hidden';

interface MobileHeaderProps {
  sidebarContent: ReactNode;
  logoDashboardLink: string; 
}

export function MobileHeader({ sidebarContent, logoDashboardLink }: MobileHeaderProps) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="md:hidden sticky top-0 z-40 flex items-center justify-between h-16 px-4 border-b border-blue-900/50 bg-[#010813] sm:px-6 shadow-md">
      <Link href={logoDashboardLink} className="flex items-center gap-2">
        <div className="bg-blue-500/10 rounded-full p-1.5">
          <LogoIcon className="h-7 w-7 text-blue-400" />
        </div>
        <div>
          <h1 className="font-headline text-lg font-bold text-white">ECHO</h1>
          <div className="flex items-center -mt-1.5">
            <span className="text-[10px] font-medium text-gray-400">BY</span>
            <span className="text-[10px] font-medium ml-1 text-blue-400">GOATS</span>
          </div>
        </div>
      </Link>
      <Sheet open={isOpen} onOpenChange={setIsOpen}>
        <SheetTrigger asChild>
          <Button 
            variant="outline" 
            size="icon" 
            aria-label="Open menu"
            className="border-blue-900 bg-blue-950/50 text-blue-400 hover:bg-blue-900/30 hover:text-blue-300 transition-colors"
          >
            <MenuIcon className="h-6 w-6" />
            <span className="sr-only">Open menu</span>
          </Button>
        </SheetTrigger>
        <SheetContent 
          side="left" 
          className="w-80 p-0 bg-[#071426] text-white flex flex-col h-full border-r border-blue-900/50 shadow-lg"
          onCloseAutoFocus={(e) => e.preventDefault()}
        >
          <VisuallyHidden>
            <SheetTitle>Navigation Menu</SheetTitle>
          </VisuallyHidden>
          <div className="flex-1 overflow-y-auto pt-4 employee-scrollbar">
            {sidebarContent}
          </div>
        </SheetContent>
      </Sheet>
    </header>
  );
}

