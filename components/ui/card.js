import { cn } from "@/lib/helpers/cn";

export function Card({ className, children }) {
  return (
    <section
      className={cn(
        "rounded-[var(--radius-lg)] border border-border/80 bg-card p-5 text-card-foreground shadow-sm",
        "transition-shadow duration-200 motion-safe:hover:shadow-card",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function CardHeader({ className, children }) {
  return <div className={cn("mb-4", className)}>{children}</div>;
}

export function CardContent({ className, children }) {
  return <div className={cn("space-y-3", className)}>{children}</div>;
}

export function CardFooter({ className, children }) {
  return (
    <div className={cn("mt-5 flex items-center justify-end", className)}>{children}</div>
  );
}
