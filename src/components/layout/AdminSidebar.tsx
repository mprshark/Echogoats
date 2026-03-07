"use client";

import { AdminSidebarContent } from './AdminSidebarContent';

export function AdminSidebar() {
  return (
    <aside className="hidden md:flex w-64 h-full bg-[#071426] text-white flex-col border-r border-blue-900/50 shadow-lg admin-scrollbar">
      <AdminSidebarContent />
    </aside>
  );
}
