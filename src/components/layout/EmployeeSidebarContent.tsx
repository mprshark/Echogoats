"use client";

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter, usePathname } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import LogoIcon from '@/components/icons/LogoIcon';
import { SidebarNav, type NavItem } from './SidebarNav';
import { LogOut, LayoutDashboard, Mic2, History, Settings as SettingsIcon } from 'lucide-react';

const employeeNavItems: NavItem[] = [
  { href: '/employee/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/employee/generate-voice', label: 'Generate Voice', icon: Mic2 },
  { href: '/employee/generation-history', label: 'Generation History', icon: History },
  { href: '/employee/settings', label: 'Settings', icon: SettingsIcon },
];

export function EmployeeSidebarContent() {
  const router = useRouter();
  const pathname = usePathname();
  const isMobileView = typeof window !== 'undefined' && window.innerWidth < 768;

  const handleSignOut = () => {
    // Assuming signOut is synchronous or updates context/redirects
    if (typeof window !== 'undefined') {
        localStorage.removeItem('echoGoSessionToken');
        localStorage.removeItem('echoGoUserRole');
        localStorage.removeItem('echoGoUserEmail');
    }
    router.push('/signin');
  };

  return (
    <>
      <div className="p-4 flex items-center justify-center md:justify-start gap-3 border-b border-sidebar-border">
        <Link href="/employee/dashboard" className="flex items-center gap-2">
          <LogoIcon className="h-10 w-10 text-sidebar-primary" />
          <h1 className="font-headline text-xl font-bold text-sidebar-primary-foreground">ECHO <span className="text-xs font-medium">by</span> GOATS</h1>
        </Link>
      </div>
      <div className="flex-grow overflow-y-auto px-2 py-4 employee-scrollbar">
        <div className="mb-6 px-2">
          <div className="text-sm text-sidebar-foreground/70">Navigation</div>
        </div>
        <SidebarNav navItems={employeeNavItems} />
      </div>
      <Separator className="my-2 bg-sidebar-border" />
      <div className="p-4 mt-auto border-t border-sidebar-border">
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start text-sidebar-foreground hover:bg-sidebar-accent hover:text-sidebar-accent-foreground"
        >
          <LogOut className="mr-2 h-5 w-5" />
          <span className="font-body">Logout</span>
        </Button>
      </div>
    </>
  );
}
