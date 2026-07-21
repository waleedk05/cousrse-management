"use client";

import { ChevronLeft, ChevronRight, Search, SlidersHorizontal } from "lucide-react";
import { cn } from "@/lib/helpers/cn";
import { Button } from "@/components/ui/buttons/button-system";

export function DataTable({
  columns = [],
  rows = [],
  className,
  title = "Data Table",
  subtitle = "Enterprise table placeholder with search/filter/sort/pagination hooks.",
}) {
  return (
    <section
      className={cn("rounded-[var(--radius-lg)] border border-border bg-card", className)}
    >
      <header className="flex flex-col gap-3 border-b border-border p-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h3 className="text-heading-sm text-heading">{title}</h3>
          <p className="text-caption text-muted-foreground">{subtitle}</p>
        </div>
        <div className="flex items-center gap-2">
          <div className="relative w-full min-w-56 sm:w-72">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <input
              className="h-10 w-full rounded-[var(--radius-md)] border border-input bg-surface pl-9 pr-3 text-body-sm"
              placeholder="Search records"
              aria-label="Search table records"
            />
          </div>
          <Button variant="outline" icon={SlidersHorizontal}>
            Filters
          </Button>
        </div>
      </header>

      {rows.length === 0 ? (
        <div className="px-4 py-10 text-center text-body-sm text-muted-foreground md:hidden">
          No data yet. Connect this table to feature modules in future milestones.
        </div>
      ) : (
        <div className="space-y-2 p-3 md:hidden">
          {rows.map((row, index) => (
            <article
              key={`card-${row.id || index}`}
              className="rounded-md border border-border/70 bg-background p-3"
            >
              {columns.map((column) => (
                <div
                  key={`card-${row.id || index}-${column.key}`}
                  className="flex items-start justify-between gap-3 py-1"
                >
                  <span className="text-[11px] uppercase tracking-wide text-muted-foreground">
                    {column.label}
                  </span>
                  <span className="max-w-[62%] text-right text-sm text-foreground">
                    {row[column.key] ?? "--"}
                  </span>
                </div>
              ))}
            </article>
          ))}
        </div>
      )}

      <div className="hidden overflow-x-auto md:block">
        <table className="min-w-full border-collapse">
          <thead className="sticky top-0 z-10 bg-navbar/80 backdrop-blur">
            <tr>
              {columns.map((column) => (
                <th
                  key={column.key}
                  className="border-b border-border px-4 py-3 text-left text-label uppercase tracking-wide text-muted-foreground"
                >
                  {column.label}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            {rows.length === 0 ? (
              <tr>
                <td
                  colSpan={Math.max(columns.length, 1)}
                  className="px-4 py-12 text-center text-body-sm text-muted-foreground"
                >
                  No data yet. Connect this table to feature modules in future milestones.
                </td>
              </tr>
            ) : (
              rows.map((row, index) => (
                <tr
                  key={row.id || index}
                  className="border-b border-border/60 transition-colors duration-150 hover:bg-card-hover"
                >
                  {columns.map((column) => (
                    <td
                      key={`${row.id || index}-${column.key}`}
                      className="px-4 py-3 text-body-sm text-foreground"
                    >
                      {row[column.key] ?? "--"}
                    </td>
                  ))}
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      <footer className="flex items-center justify-between gap-3 border-t border-border p-4">
        <p className="text-caption text-muted-foreground">Page 1 of 1</p>
        <div className="flex items-center gap-1">
          <Button variant="ghost" size="icon" aria-label="Previous page">
            <ChevronLeft className="h-4 w-4" />
          </Button>
          <Button variant="ghost" size="icon" aria-label="Next page">
            <ChevronRight className="h-4 w-4" />
          </Button>
        </div>
      </footer>
    </section>
  );
}
