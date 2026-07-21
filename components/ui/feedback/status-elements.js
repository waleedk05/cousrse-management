import { cn } from "@/lib/helpers/cn";

export function Tag({ className, children }) {
  return (
    <span
      className={cn(
        "inline-flex items-center rounded-full bg-muted px-2 py-1 text-caption text-muted-foreground",
        className,
      )}
    >
      {children}
    </span>
  );
}

export function StatusBadge({ status, className }) {
  const statusMap = {
    present: "bg-success/10 text-success border-success/30",
    absent: "bg-danger/10 text-danger border-danger/30",
    ongoing: "bg-info/10 text-info border-info/30",
    completed: "bg-secondary/10 text-secondary border-secondary/30",
  };

  return (
    <span
      className={cn(
        "inline-flex rounded-full border px-2 py-1 text-caption font-medium",
        statusMap[status] || "bg-muted text-foreground",
        className,
      )}
    >
      {status}
    </span>
  );
}

export function Avatar({ name = "Admin User", src, className }) {
  const initials = name
    .split(" ")
    .slice(0, 2)
    .map((item) => item[0])
    .join("")
    .toUpperCase();

  if (src) {
    return (
      <img
        src={src}
        alt={name}
        className={cn("h-9 w-9 rounded-full object-cover", className)}
      />
    );
  }

  return (
    <span
      className={cn(
        "inline-grid h-9 w-9 place-items-center rounded-full bg-primary/15 text-caption font-semibold text-primary",
        className,
      )}
    >
      {initials}
    </span>
  );
}

export function LinearProgress({ value = 0, className }) {
  return (
    <div className={cn("h-2 w-full overflow-hidden rounded-full bg-muted", className)}>
      <div
        className="h-full rounded-full bg-primary transition-all duration-(--duration-normal)"
        style={{ width: `${value}%` }}
      />
    </div>
  );
}

export function CircularProgress({ value = 0, size = 56 }) {
  const stroke = 6;
  const radius = (size - stroke) / 2;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference - (value / 100) * circumference;

  return (
    <svg
      width={size}
      height={size}
      viewBox={`0 0 ${size} ${size}`}
      role="img"
      aria-label={`${value}% progress`}
    >
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="var(--muted)"
        strokeWidth={stroke}
        fill="none"
      />
      <circle
        cx={size / 2}
        cy={size / 2}
        r={radius}
        stroke="var(--primary)"
        strokeWidth={stroke}
        strokeLinecap="round"
        fill="none"
        strokeDasharray={circumference}
        strokeDashoffset={offset}
        transform={`rotate(-90 ${size / 2} ${size / 2})`}
      />
      <text
        x="50%"
        y="50%"
        dominantBaseline="middle"
        textAnchor="middle"
        className="fill-foreground text-caption font-semibold"
      >
        {value}%
      </text>
    </svg>
  );
}

export function Timeline({ items = [] }) {
  return (
    <ol className="space-y-3">
      {items.map((item) => (
        <li key={item.id} className="flex gap-3">
          <span
            className="mt-1.5 h-2.5 w-2.5 rounded-full bg-primary"
            aria-hidden="true"
          />
          <div>
            <p className="text-body-sm text-heading">{item.title}</p>
            <p className="text-caption text-muted-foreground">{item.meta}</p>
          </div>
        </li>
      ))}
    </ol>
  );
}

export function CalendarPlaceholder({ className }) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-dashed border-border bg-card p-6 text-body-sm text-muted-foreground",
        className,
      )}
    >
      Calendar component placeholder
    </div>
  );
}

export function ChartPlaceholder({ title = "Chart", className }) {
  return (
    <div
      className={cn(
        "rounded-[var(--radius-lg)] border border-dashed border-border bg-card p-6",
        className,
      )}
    >
      <h3 className="text-heading-sm text-heading">{title}</h3>
      <div className="mt-4 h-40 rounded-md bg-muted" />
    </div>
  );
}
