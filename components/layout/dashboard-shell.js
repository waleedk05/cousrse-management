"use client";

import { useState } from "react";
import { motion } from "framer-motion";
import { DashboardSidebar } from "@/components/navigation/dashboard-sidebar";
import { TopNavbar } from "@/components/navigation/top-navbar";
import { Container } from "@/components/ui/container";
import { ScrollToTop } from "@/components/ui/navigation/scroll-to-top";
import { pageTransition } from "@/lib/animations/motion-presets";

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

        <motion.main
          className="flex-1"
          initial={pageTransition.initial}
          animate={pageTransition.animate}
          transition={pageTransition.transition}
        >
          <Container className="py-6 sm:py-8">{children}</Container>
        </motion.main>

        <ScrollToTop />

        <footer className="border-t border-border/80 px-4 py-3 text-xs text-muted-foreground sm:px-6">
          Foundation Milestone · AI Bootcamp Management System
        </footer>
      </div>
    </div>
  );
}
