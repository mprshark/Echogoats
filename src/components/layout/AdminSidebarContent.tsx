"use client";

import type { ReactNode } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { Button } from '@/components/ui/button';
import { Separator } from '@/components/ui/separator';
import LogoIcon from '@/components/icons/LogoIcon';
import { SidebarNav, type NavItem } from './SidebarNav';
import { LogOut, LayoutDashboard, Users, Voicemail, History, Settings as SettingsIcon } from 'lucide-react';

const adminNavItems: NavItem[] = [
  { href: '/admin/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { href: '/admin/manage-users', label: 'Manage Users', icon: Users },
  { href: '/admin/voice-models', label: 'Voice Models', icon: Voicemail },
  { href: '/admin/history', label: 'History', icon: History },
  { href: '/admin/settings', label: 'Settings', icon: SettingsIcon },
];

export function AdminSidebarContent() {
  const router = useRouter();

  const handleSignOut = () => {
    // Assuming signOut is synchronous or updates context/redirects
    // If signOut was in '@/lib/auth' and it cleared localStorage:
    if (typeof window !== 'undefined') {
        localStorage.removeItem('echoGoSessionToken');
        localStorage.removeItem('echoGoUserRole');
        localStorage.removeItem('echoGoUserEmail');
    }
    router.push('/signin');
  };

  return (
    <>
      <div className="p-4 flex items-center gap-3 border-b border-blue-900/50 bg-blue-900/10">
        <Link href="/admin/dashboard" className="flex items-center gap-2">
          <div className="bg-blue-950 rounded-full p-1.5 shadow-md border border-blue-800/50">
            <LogoIcon className="h-7 w-7 text-blue-400" />
          </div>
          <div>
            <h1 className="font-headline text-xl font-bold text-white">ECHO</h1>
            <div className="flex items-center -mt-1.5">
              <span className="text-[10px] font-medium text-blue-300/70">BY</span>
              <span className="text-[10px] font-medium ml-1 text-blue-300">GOATS</span>
            </div>
          </div>
        </Link>
      </div>
      <div className="flex-grow overflow-y-auto py-2 admin-scrollbar">
        <SidebarNav navItems={adminNavItems} />
      </div>
      <Separator className="my-2 bg-blue-900/50" />
      <div className="p-4 mt-auto border-t border-blue-900/50">
        <Button
          variant="ghost"
          onClick={handleSignOut}
          className="w-full justify-start text-gray-300 hover:bg-blue-900/30 hover:text-white group"
        >
          <LogOut className="mr-2 h-5 w-5 group-hover:animate-pulse text-blue-400" />
          <span className="font-body">Logout</span>
        </Button>
      </div>
    </>
  );
}
