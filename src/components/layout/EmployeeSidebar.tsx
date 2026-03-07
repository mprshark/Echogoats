"use client";

import { EmployeeSidebarContent } from './EmployeeSidebarContent';

export function EmployeeSidebar() {
  return (
    <aside className="hidden md:flex w-52 lg:w-64 h-full bg-sidebar text-sidebar-foreground flex-col border-r border-sidebar-border shadow-lg z-10 employee-scrollbar">
      <EmployeeSidebarContent />
    </aside>
  );
}
