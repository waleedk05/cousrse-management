import { cn } from "@/lib/helpers/cn";

export function Skeleton({ className }) {
  return (
    <div
      className={cn("animate-pulse rounded-md bg-muted", className)}
      aria-hidden="true"
    />
  );
}
