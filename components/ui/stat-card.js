import { Card } from "@/components/ui/card";
import { cn } from "@/lib/helpers/cn";

export function StatCard({ title, value, trend, icon: Icon, className }) {
  return (
    <Card className={cn("relative overflow-hidden", className)}>
      <div className="mb-4 flex items-center justify-between">
        <p className="text-sm font-medium text-muted-foreground">{title}</p>
        {Icon ? (
          <span className="rounded-xl border border-border bg-background p-2 text-muted-foreground">
            <Icon className="h-4 w-4" aria-hidden="true" />
          </span>
        ) : null}
      </div>
      <p className="text-2xl font-semibold tracking-tight text-foreground">{value}</p>
      {trend ? <p className="mt-2 text-xs text-muted-foreground">{trend}</p> : null}
    </Card>
  );
}
