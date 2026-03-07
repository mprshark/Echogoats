"use client";

import type { LucideIcon } from 'lucide-react';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { cn } from '@/lib/utils';
import { Button } from '@/components/ui/button';
import { Tooltip, TooltipContent, TooltipTrigger, TooltipProvider } from '@/components/ui/tooltip';

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
}

interface SidebarNavProps {
  navItems: NavItem[];
  isCollapsed?: boolean; // For icon-only mode if sidebar supports it
}

export function SidebarNav({ navItems, isCollapsed }: SidebarNavProps) {
  const pathname = usePathname();
  const isMobileView = typeof window !== 'undefined' && window.innerWidth < 768;

  // Don't use tooltips on mobile as they're not touch-friendly
  const NavItemWrapper = ({ children, label, isMobile }: { children: React.ReactNode; label: string; isMobile: boolean }) => {
    if (isMobile || !isCollapsed) {
      return <>{children}</>;
    }
    
    return (
      <Tooltip>
        <TooltipTrigger asChild>{children}</TooltipTrigger>
        <TooltipContent side="right">
          <p>{label}</p>
        </TooltipContent>
      </Tooltip>
    );
  };

  return (
    <TooltipProvider delayDuration={0}>
      <nav className="flex flex-col gap-2 px-2 md:px-3 py-2">
        {navItems.map((item) => {
          const isActive = pathname === item.href || (item.href !== '/' && pathname.startsWith(item.href));
          return (
            <NavItemWrapper key={item.label} label={item.label} isMobile={isMobileView}>
              <Button
                asChild
                variant={'ghost'} // Base variant, active/hover styles are applied via cn()
                className={cn(
                  "w-full justify-start h-12 md:h-10 rounded-md transition-all duration-200",
                  isActive 
                    ? "bg-blue-800/30 text-blue-300 font-medium hover:bg-blue-800/40 hover:text-blue-200 shadow-sm" 
                    : "text-gray-400 hover:bg-blue-900/20 hover:text-gray-200",
                  isCollapsed && "justify-center"
                )}
              >
                <Link href={item.href} className="flex items-center gap-3 w-full">
                  <div className={cn(
                    "flex items-center justify-center",
                    isActive ? "text-blue-400" : "text-gray-400"
                  )}>
                    <item.icon className={cn("h-5 w-5 shrink-0", isCollapsed && "mx-auto")} />
                  </div>
                  {!isCollapsed && (
                    <span className={cn(
                      "font-body text-sm transition-transform",
                      isActive ? "translate-x-0.5" : ""
                    )}>
                      {item.label}
                    </span>
                  )}
                </Link>
              </Button>
            </NavItemWrapper>
          );
        })}
      </nav>
    </TooltipProvider>
  );
}
