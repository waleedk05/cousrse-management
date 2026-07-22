"use client";

import { useState } from "react";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";
import { TopNavbar } from "@/components/navigation/top-navbar";
import { Container } from "@/components/ui/container";

export function DashboardShell({ children }) {
  const [collapsed, setCollapsed] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      <DashboardSidebar
        collapsed={collapsed}
        onToggle={() => setCollapsed((prev) => !prev)}
        mobileOpen={mobileOpen}
        onMobileOpenChange={setMobileOpen}
      />

      <div className="flex min-w-0 flex-1 flex-col">
        <TopNavbar onMobileMenu={() => setMobileOpen(true)} />

        <main className="flex-1">
          <Container className="py-6 sm:py-8">{children}</Container>
        </main>

        <footer className="border-t border-border/80 px-4 py-3 text-xs text-muted-foreground sm:px-6">
          Grade 8 Pilot · Attendance Management System
        </footer>
      </div>
    </div>
  );
}
