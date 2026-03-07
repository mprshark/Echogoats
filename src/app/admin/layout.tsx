import type { ReactNode } from 'react';
import { AdminSidebar } from '@/components/layout/AdminSidebar';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { AdminSidebarContent } from '@/components/layout/AdminSidebarContent'; // Import the content component

export default function AdminLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['admin']}>
      <div className="flex h-screen bg-[#010813]"> {/* Dark blue/black background */}
        <AdminSidebar /> {/* Desktop sidebar, hidden on mobile */}
        <div className="flex flex-col flex-1 w-full md:w-auto overflow-hidden">
          <MobileHeader sidebarContent={<AdminSidebarContent />} logoDashboardLink="/admin/dashboard" /> {/* Mobile header */}
          <main className="flex-1 p-4 md:p-6 overflow-y-auto bg-[#010813] text-white admin-scrollbar">
            {children}
          </main>
        </div>
      </div>
    </ProtectedRoute>
  );
}
