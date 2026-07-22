"use client";

import { usePathname } from "next/navigation";
import { Menu, ChevronRight } from "lucide-react";
import { cn } from "@/lib/helpers/cn";
import { Button } from "@/components/ui/button";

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
  const breadcrumb = getBreadcrumb(pathname);

  return (
    <header className="sticky top-0 z-30 border-b border-border/80 bg-background">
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

        <div className="hidden items-center gap-2 md:flex">
          {breadcrumb.map((item, index) => (
            <span
              key={`${item}-${index}`}
              className="inline-flex items-center text-sm text-muted-foreground"
            >
              {index > 0 && <ChevronRight className="mx-1.5 h-3.5 w-3.5" />}
              <span
                className={cn(
                  index === breadcrumb.length - 1 && "font-semibold text-foreground",
                )}
              >
                {item}
              </span>
            </span>
          ))}
        </div>
      </div>
    </header>
  );
}
