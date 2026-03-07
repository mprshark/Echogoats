import type { ReactNode } from 'react';
import { EmployeeSidebar } from '@/components/layout/EmployeeSidebar';
import ProtectedRoute from '@/components/layout/ProtectedRoute';
import { MobileHeader } from '@/components/layout/MobileHeader';
import { MobileBottomNav } from '@/components/layout/MobileBottomNav';
import { EmployeeSidebarContent } from '@/components/layout/EmployeeSidebarContent'; // Import the content component

export default function EmployeeLayout({ children }: { children: ReactNode }) {
  return (
    <ProtectedRoute allowedRoles={['employee']}>
      <div className="flex flex-col md:flex-row h-screen bg-background">
        <EmployeeSidebar /> {/* Desktop sidebar, hidden on mobile */}
        <div className="flex flex-col flex-1 w-full md:w-auto overflow-hidden">
          <MobileHeader sidebarContent={<EmployeeSidebarContent />} logoDashboardLink="/employee/dashboard"/> {/* Mobile header */}
          <main className="flex-1 p-3 sm:p-4 md:p-6 overflow-y-auto pb-16 md:pb-6 employee-scrollbar">
            {children}
          </main>
          <MobileBottomNav /> {/* Mobile bottom navigation */}
        </div>
      </div>
    </ProtectedRoute>
  );
}
