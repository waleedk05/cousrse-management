"use client";

import { Drawer } from "@/components/ui/drawer";

export function RightDrawer(props) {
  return <Drawer side="right" {...props} />;
}

export function BottomDrawer({ open, onOpenChange, title, children }) {
  return (
    <Drawer open={open} onOpenChange={onOpenChange} title={title} side="right">
      <div className="sm:hidden">{children}</div>
      <div className="hidden rounded-[var(--radius-md)] border border-dashed border-border bg-muted p-3 text-body-sm text-muted-foreground sm:block">
        Bottom drawer placeholder renders full experience on mobile.
      </div>
    </Drawer>
  );
}

export function SidebarDrawer(props) {
  return <Drawer side="left" {...props} />;
}
