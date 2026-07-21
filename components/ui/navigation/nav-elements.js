"use client";

import Link from "next/link";
import { useState } from "react";
import { ChevronDown, ChevronRight } from "lucide-react";
import { cn } from "@/lib/helpers/cn";

export function Breadcrumbs({ items = [] }) {
  return (
    <nav
      aria-label="Breadcrumb"
      className="flex flex-wrap items-center gap-1 text-caption text-muted-foreground"
    >
      {items.map((item, index) => (
        <span key={item.label} className="inline-flex items-center gap-1">
          {index > 0 ? <ChevronRight className="h-3.5 w-3.5" aria-hidden="true" /> : null}
          {item.href ? (
            <Link href={item.href}>{item.label}</Link>
          ) : (
            <span>{item.label}</span>
          )}
        </span>
      ))}
    </nav>
  );
}

export function Tabs({ items = [], value, onValueChange }) {
  return (
    <div className="inline-flex rounded-[var(--radius-md)] border border-border bg-muted p-1">
      {items.map((item) => {
        const active = value === item.value;
        return (
          <button
            key={item.value}
            type="button"
            className={cn(
              "rounded-[calc(var(--radius-md)-2px)] px-3 py-1.5 text-body-sm transition-colors",
              active ? "bg-card text-heading shadow-xs" : "text-muted-foreground",
            )}
            onClick={() => onValueChange?.(item.value)}
          >
            {item.label}
          </button>
        );
      })}
    </div>
  );
}

export function Accordion({ items = [] }) {
  const [openId, setOpenId] = useState(items[0]?.id || null);

  return (
    <div className="space-y-2">
      {items.map((item) => {
        const open = openId === item.id;
        return (
          <section
            key={item.id}
            className="rounded-[var(--radius-md)] border border-border bg-card"
          >
            <button
              type="button"
              className="flex w-full items-center justify-between px-4 py-3 text-left"
              onClick={() => setOpenId(open ? null : item.id)}
              aria-expanded={open}
            >
              <span className="text-body-sm text-heading">{item.title}</span>
              <ChevronDown
                className={cn(
                  "h-4 w-4 text-muted-foreground transition-transform",
                  open && "rotate-180",
                )}
              />
            </button>
            {open ? (
              <div className="border-t border-border px-4 py-3 text-body-sm text-muted-foreground">
                {item.content}
              </div>
            ) : null}
          </section>
        );
      })}
    </div>
  );
}

export function Collapsible({ title, children }) {
  const [open, setOpen] = useState(false);

  return (
    <section className="rounded-[var(--radius-md)] border border-border bg-card">
      <button
        type="button"
        className="flex w-full items-center justify-between px-4 py-3 text-body-sm text-heading"
        aria-expanded={open}
        onClick={() => setOpen((prev) => !prev)}
      >
        {title}
        <ChevronDown
          className={cn(
            "h-4 w-4 text-muted-foreground transition-transform",
            open && "rotate-180",
          )}
        />
      </button>
      {open ? <div className="border-t border-border px-4 py-3">{children}</div> : null}
    </section>
  );
}

export function Popover({ trigger, children }) {
  const [open, setOpen] = useState(false);

  return (
    <div className="relative inline-flex">
      <button type="button" onClick={() => setOpen((prev) => !prev)}>
        {trigger}
      </button>
      {open ? (
        <div className="absolute right-0 top-[calc(100%+8px)] z-50 min-w-56 rounded-[var(--radius-md)] border border-border bg-popover p-3 text-popover-foreground shadow-floating">
          {children}
        </div>
      ) : null}
    </div>
  );
}
