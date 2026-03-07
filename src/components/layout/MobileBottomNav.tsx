"use client";

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { LayoutDashboard, Mic2, History, Settings as SettingsIcon } from 'lucide-react';

export function MobileBottomNav() {
  const pathname = usePathname();
  
  const navItems = [
    { href: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { href: '/employee/generate-voice', label: 'Generate', icon: Mic2 },
    { href: '/employee/generation-history', label: 'History', icon: History },
    { href: '/employee/settings', label: 'Settings', icon: SettingsIcon },
  ];

  return (
    <nav className="md:hidden fixed bottom-0 left-0 right-0 bg-[#010813] border-t border-blue-900/50 shadow-lg z-40">
      <div className="flex items-center justify-around h-16">
        {navItems.map((item) => {
          const isActive = pathname === item.href || pathname.startsWith(item.href + '/');
          return (
            <Link 
              key={item.href}
              href={item.href}
              className={cn(
                "flex flex-col items-center justify-center w-full h-full transition-colors",
                isActive 
                  ? "text-blue-400" 
                  : "text-gray-400 hover:text-gray-200"
              )}
            >
              <item.icon className="h-5 w-5 mb-1" />
              <span className="text-[10px]">{item.label}</span>
            </Link>
          );
        })}
      </div>
    </nav>
  );
} 