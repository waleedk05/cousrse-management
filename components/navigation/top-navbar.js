"use client";

import { useEffect, useMemo, useRef } from "react";
import { usePathname } from "next/navigation";
import { Bell, ChevronRight, LogOut, Menu, Settings, UserCircle2 } from "lucide-react";
import { useLiveTime } from "@/hooks/use-live-time";
import { APP_SHORT_NAME } from "@/lib/constants/app";
import { cn } from "@/lib/helpers/cn";
import { Button } from "@/components/ui/button";
import { SearchBar } from "@/components/ui/search-bar";
import { Dropdown } from "@/components/ui/dropdown";

function getBreadcrumb(pathname) {
  const segments = pathname.split("/").filter(Boolean);

  if (segments.length === 0) return ["Dashboard"];

  return segments.map((segment) =>
    segment
      .split("-")
      .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
      .join(" "),
  );
}

export function TopNavbar({ onMobileMenu }) {
  const pathname = usePathname();
  const liveTime = useLiveTime();
  const breadcrumb = useMemo(() => getBreadcrumb(pathname), [pathname]);
  const searchRef = useRef(null);

  useEffect(() => {
    function onKeyDown(event) {
      if (event.key !== "/") return;

      const activeTag = document.activeElement?.tagName?.toLowerCase();
      const isTypingField =
        activeTag === "input" ||
        activeTag === "textarea" ||
        document.activeElement?.getAttribute("contenteditable") === "true";

      if (isTypingField) return;

      event.preventDefault();
      searchRef.current?.focus();
    }

    document.addEventListener("keydown", onKeyDown);
    return () => document.removeEventListener("keydown", onKeyDown);
  }, []);

  return (
    <header
      className={cn(
        "sticky top-0 z-30 border-b border-border/80 bg-background/80 backdrop-blur-xl",
        "supports-[backdrop-filter]:bg-background/70",
      )}
    >
      <div className="flex h-16 items-center gap-3 px-4 sm:px-6">
        <Button
          size="icon"
          variant="ghost"
          className="md:hidden"
          onClick={onMobileMenu}
          aria-label="Open menu"
        >
          <Menu className="h-4 w-4" />
        </Button>

        <div className="hidden min-w-0 items-center gap-2 md:flex">
          <span className="rounded-md border border-border bg-muted px-2 py-1 text-xs font-semibold text-muted-foreground">
            {APP_SHORT_NAME}
          </span>
          {breadcrumb.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="inline-flex items-center text-sm text-muted-foreground"
            >
              {index > 0 ? <ChevronRight className="mr-1.5 h-3.5 w-3.5" /> : null}
              <span
                className={cn(
                  index === breadcrumb.length - 1 && "font-medium text-foreground",
                )}
              >
                {item}
              </span>
            </span>
          ))}
        </div>

        <SearchBar
          ref={searchRef}
          placeholder="Search bootcamp management..."
          className="ml-auto max-w-md"
          aria-label="Search"
          title="Press / to focus"
        />

        <div className="hidden items-center gap-2 lg:flex">
          <span className="rounded-md border border-border bg-muted px-2 py-1 text-xs text-muted-foreground">
            {liveTime}
          </span>
        </div>


        <Button size="icon" variant="ghost" aria-label="Notifications">
          <Bell className="h-4 w-4" />
        </Button>

        <Dropdown
          label={
            <span className="inline-flex items-center gap-2">
              <UserCircle2 className="h-4 w-4 text-muted-foreground" />
              <span className="hidden text-sm font-medium text-foreground sm:inline">
                Admin
              </span>
            </span>
          }
          menuClassName="w-52"
        >
          <button
            type="button"
            role="menuitem"
            className="flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-body-sm hover:bg-muted"
          >
            <Settings className="h-4 w-4" />
            Profile Settings
          </button>
          <button
            type="button"
            role="menuitem"
            className="mt-1 flex w-full items-center gap-2 rounded-md px-2 py-2 text-left text-body-sm text-danger hover:bg-danger/10"
          >
            <LogOut className="h-4 w-4" />
            Sign Out
          </button>
        </Dropdown>
      </div>
    </header>
  );
}
