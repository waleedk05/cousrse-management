"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { AnimatePresence, motion } from "framer-motion";
import {
  BarChart3,
  CalendarCheck2,
  CalendarDays,
  ChevronLeft,
  ChevronRight,
  Gauge,
  GraduationCap,
  LayoutGrid,
  Megaphone,
  MonitorPlay,
  Settings2,
  X,
} from "lucide-react";
import { APP_SHORT_NAME } from "@/lib/constants/app";
import { DASHBOARD_NAV_ITEMS } from "@/lib/constants/navigation";
import {
  drawerVariants,
  sidebarVariants,
  staggerContainer,
  fadeInUp,
} from "@/lib/animations/motion-presets";
import { cn } from "@/lib/helpers/cn";
import { Button } from "@/components/ui/button";
import { Tooltip } from "@/components/ui/tooltip";

const iconMap = {
  LayoutGrid,
  GraduationCap,
  CalendarCheck2,
  CalendarDays,
  MonitorPlay,
  Gauge,
  Megaphone,
  BarChart3,
  Settings2,
};

function NavList({ collapsed = false, onNavigate }) {
  const pathname = usePathname();
  const sections = DASHBOARD_NAV_ITEMS.reduce((acc, item) => {
    const key = item.section || "General";
    if (!acc[key]) acc[key] = [];
    acc[key].push(item);
    return acc;
  }, {});

  return (
    <nav className="space-y-5">
      {Object.entries(sections).map(([section, items]) => (
        <motion.div
          key={section}
          variants={staggerContainer}
          initial="hidden"
          animate="show"
        >
          {!collapsed ? (
            <p className="mb-2 px-2 text-[11px] font-semibold uppercase tracking-wider text-muted-foreground">
              {section}
            </p>
          ) : null}
          <div className="space-y-1.5">
            {items.map((item) => {
              const Icon = iconMap[item.icon] || LayoutGrid;
              const isActive =
                pathname === item.href ||
                (item.href !== "/dashboard" && pathname.startsWith(item.href));

              const link = (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={onNavigate}
                  className={cn(
                    "group relative flex h-11 items-center gap-3 rounded-[var(--radius-md)] px-3 text-sm font-medium transition-all",
                    isActive
                      ? "bg-primary text-primary-foreground shadow-sm"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground",
                  )}
                >
                  <Icon className="h-4 w-4 shrink-0" aria-hidden="true" />
                  <span className={cn("truncate", collapsed && "hidden")}>
                    {item.label}
                  </span>
                </Link>
              );

              if (collapsed) {
                return (
                  <Tooltip key={item.href} content={item.label}>
                    {link}
                  </Tooltip>
                );
              }

              return link;
            })}
          </div>
        </motion.div>
      ))}
    </nav>
  );
}

export function DashboardSidebar({
  collapsed,
  onToggle,
  mobileOpen,
  onMobileOpenChange,
}) {
  return (
    <>
      <motion.aside
        className="sticky top-0 hidden h-screen border-r border-border/80 bg-sidebar md:flex md:flex-col"
        animate={collapsed ? "collapsed" : "expanded"}
        variants={sidebarVariants}
        transition={{ type: "spring", stiffness: 280, damping: 30 }}
      >
        <div className="flex h-16 items-center justify-between border-b border-border/80 px-3">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-primary/10 text-sm font-semibold text-primary">
              AI
            </span>
            {!collapsed ? (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">
                  {APP_SHORT_NAME}
                </p>
                <p className="truncate text-xs text-muted-foreground">Management</p>
              </div>
            ) : null}
          </div>
          <Button
            size="icon"
            variant="ghost"
            className="hidden md:inline-flex"
            onClick={onToggle}
            aria-label={collapsed ? "Expand sidebar" : "Collapse sidebar"}
          >
            {collapsed ? (
              <ChevronRight className="h-4 w-4" />
            ) : (
              <ChevronLeft className="h-4 w-4" />
            )}
          </Button>
        </div>

        <div className="flex-1 overflow-y-auto p-3">
          <NavList collapsed={collapsed} />
        </div>
      </motion.aside>

      <AnimatePresence>
        {mobileOpen ? (
          <div className="fixed inset-0 z-50 md:hidden">
            <motion.button
              type="button"
              className="absolute inset-0 bg-black/45"
              aria-label="Close navigation"
              onClick={() => onMobileOpenChange(false)}
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
            />
            <motion.aside
              className="relative z-10 h-full w-[88%] max-w-xs border-r border-border bg-sidebar p-3"
              variants={drawerVariants}
              initial="hidden"
              animate="visible"
              exit="exit"
              transition={{ type: "spring", stiffness: 320, damping: 32 }}
            >
              <div className="mb-4 flex h-12 items-center justify-between px-1">
                <p className="text-sm font-semibold text-foreground">ABMS Navigation</p>
                <Button
                  size="icon"
                  variant="ghost"
                  aria-label="Close navigation"
                  onClick={() => onMobileOpenChange(false)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <NavList onNavigate={() => onMobileOpenChange(false)} />
            </motion.aside>
          </div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
