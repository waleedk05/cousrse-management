import { cn } from "@/lib/helpers/cn";

export function FormSection({ title, description, className, children }) {
  return (
    <section
      className={cn(
        "space-y-4 rounded-[var(--radius-lg)] border border-border bg-card p-5",
        className,
      )}
    >
      <div>
        <h3 className="text-heading-sm text-heading">{title}</h3>
        {description ? (
          <p className="mt-1 text-body-sm text-muted-foreground">{description}</p>
        ) : null}
      </div>
      {children}
    </section>
  );
}

export function FieldWrapper({
  label,
  hint,
  error,
  success,
  required,
  className,
  children,
}) {
  return (
    <div className={cn("space-y-1.5", className)}>
      <label className="text-label text-heading">
        {label}
        {required ? <span className="ml-1 text-danger">*</span> : null}
      </label>
      {children}
      {error ? <p className="text-caption text-danger">{error}</p> : null}
      {!error && success ? <p className="text-caption text-success">{success}</p> : null}
      {!error && !success && hint ? (
        <p className="text-caption text-muted-foreground">{hint}</p>
      ) : null}
    </div>
  );
}
