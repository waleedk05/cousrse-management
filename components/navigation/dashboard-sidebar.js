"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { ChevronLeft, ChevronRight, LayoutGrid, X } from "lucide-react";
import { APP_SHORT_NAME } from "@/lib/constants/app";
import { DASHBOARD_NAV_ITEMS } from "@/lib/constants/navigation";
import { cn } from "@/lib/helpers/cn";
import { Button } from "@/components/ui/button";

const iconMap = {
  LayoutGrid,
};

function NavList({ collapsed = false, onNavigate }) {
  const pathname = usePathname();

  return (
    <nav className="space-y-2">
      {DASHBOARD_NAV_ITEMS.map((item) => {
        const Icon = iconMap[item.icon] || LayoutGrid;
        const isActive = pathname === item.href;

        return (
          <Link
            key={item.href}
            href={item.href}
            onClick={onNavigate}
            className={cn(
              "flex h-10 items-center gap-3 rounded-lg px-3 text-sm font-medium transition-colors",
              isActive
                ? "bg-primary text-primary-foreground"
                : "text-muted-foreground hover:bg-muted hover:text-foreground",
            )}
          >
            <Icon className="h-4 w-4 shrink-0" />
            {!collapsed && <span>{item.label}</span>}
          </Link>
        );
      })}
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
      <aside
        className="sticky top-0 hidden h-screen border-r border-border/80 bg-sidebar md:flex md:w-64 md:flex-col transition-all duration-200"
        style={{ width: collapsed ? "80px" : "256px" }}
      >
        <div className="flex h-16 items-center justify-between border-b border-border/80 px-3">
          <div className="flex items-center gap-2 overflow-hidden">
            <span className="grid h-9 w-9 place-items-center rounded-lg bg-primary text-sm font-semibold text-primary-foreground">
              G8
            </span>
            {!collapsed && (
              <div className="min-w-0">
                <p className="truncate text-sm font-semibold text-foreground">Grade 8</p>
                <p className="truncate text-xs text-muted-foreground">Pilot</p>
              </div>
            )}
          </div>
          <Button
            size="icon"
            variant="ghost"
            onClick={onToggle}
            aria-label={collapsed ? "Expand" : "Collapse"}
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
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 md:hidden">
          <button
            className="absolute inset-0 bg-black/45"
            onClick={() => onMobileOpenChange(false)}
          />
          <aside className="relative z-10 h-full w-64 border-r border-border bg-sidebar p-3">
            <div className="mb-4 flex items-center justify-between">
              <p className="text-sm font-semibold">Navigation</p>
              <Button
                size="icon"
                variant="ghost"
                onClick={() => onMobileOpenChange(false)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>
            <NavList onNavigate={() => onMobileOpenChange(false)} />
          </aside>
        </div>
      )}
    </>
  );
}
