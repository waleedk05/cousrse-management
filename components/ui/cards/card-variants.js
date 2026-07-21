import { cn } from "@/lib/helpers/cn";

function BaseCard({ className, children }) {
  return (
    <section
      className={cn(
        "rounded-[var(--radius-lg)] border border-border/80 bg-card p-5 text-card-foreground shadow-card",
        className,
      )}
    >
      {children}
    </section>
  );
}

export function DashboardCard(props) {
  return <BaseCard {...props} />;
}

export function StatisticsCard({ title, value, trend, className }) {
  return (
    <BaseCard className={cn("space-y-2", className)}>
      <p className="text-label text-muted-foreground">{title}</p>
      <p className="text-heading-lg text-heading">{value}</p>
      {trend ? <p className="text-caption text-muted-foreground">{trend}</p> : null}
    </BaseCard>
  );
}

export function FeatureCard({ title, description, icon: Icon, className }) {
  return (
    <BaseCard className={cn("space-y-3", className)}>
      {Icon ? <Icon className="h-5 w-5 text-primary" aria-hidden="true" /> : null}
      <h3 className="text-heading-sm text-heading">{title}</h3>
      <p className="text-body-sm text-muted-foreground">{description}</p>
    </BaseCard>
  );
}

export function InformationCard({ title, body, className }) {
  return (
    <BaseCard className={className}>
      <h3 className="text-heading-sm text-heading">{title}</h3>
      <p className="mt-2 text-body-sm text-muted-foreground">{body}</p>
    </BaseCard>
  );
}

export function AnnouncementCard({ title, meta, body, className }) {
  return (
    <BaseCard className={cn("space-y-2", className)}>
      <p className="text-caption text-muted-foreground">{meta}</p>
      <h3 className="text-heading-sm text-heading">{title}</h3>
      <p className="text-body-sm text-muted-foreground">{body}</p>
    </BaseCard>
  );
}

export function ProgressCard({ title, progress, note, className }) {
  return (
    <BaseCard className={cn("space-y-3", className)}>
      <div className="flex items-center justify-between">
        <h3 className="text-heading-sm text-heading">{title}</h3>
        <p className="text-caption text-muted-foreground">{progress}%</p>
      </div>
      <div className="h-2 overflow-hidden rounded-full bg-muted">
        <div
          className="h-full rounded-full bg-primary"
          style={{ width: `${progress}%` }}
        />
      </div>
      {note ? <p className="text-caption text-muted-foreground">{note}</p> : null}
    </BaseCard>
  );
}

export function TimelineCard({ title, items = [], className }) {
  return (
    <BaseCard className={cn("space-y-4", className)}>
      <h3 className="text-heading-sm text-heading">{title}</h3>
      <ol className="space-y-3">
        {items.map((item) => (
          <li key={item.id} className="flex gap-3">
            <span
              className="mt-1 h-2.5 w-2.5 rounded-full bg-primary"
              aria-hidden="true"
            />
            <div>
              <p className="text-body-sm text-heading">{item.title}</p>
              <p className="text-caption text-muted-foreground">{item.meta}</p>
            </div>
          </li>
        ))}
      </ol>
    </BaseCard>
  );
}

export function EmptyStateCard({ title, description, action, className }) {
  return (
    <BaseCard className={cn("text-center", className)}>
      <h3 className="text-heading-sm text-heading">{title}</h3>
      <p className="mx-auto mt-2 max-w-md text-body-sm text-muted-foreground">
        {description}
      </p>
      {action ? <div className="mt-5">{action}</div> : null}
    </BaseCard>
  );
}
