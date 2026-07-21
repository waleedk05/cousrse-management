"use client";

import { Search } from "lucide-react";
import { cn } from "@/lib/helpers/cn";

function baseFieldClass(hasError) {
  return cn(
    "w-full rounded-[var(--radius-md)] border bg-surface px-3 py-2.5 text-body-sm text-foreground",
    "placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring",
    hasError ? "border-danger" : "border-input",
  );
}

export function TextInput({ className, error, ...props }) {
  return <input className={cn(baseFieldClass(Boolean(error)), className)} {...props} />;
}

export function TextArea({ className, error, ...props }) {
  return (
    <textarea
      className={cn(baseFieldClass(Boolean(error)), "min-h-28 resize-y", className)}
      {...props}
    />
  );
}

export function SelectInput({ className, options = [], error, ...props }) {
  return (
    <select className={cn(baseFieldClass(Boolean(error)), className)} {...props}>
      {options.map((option) => (
        <option key={option.value} value={option.value}>
          {option.label}
        </option>
      ))}
    </select>
  );
}

export function SearchInput({ className, ...props }) {
  return (
    <div className="relative">
      <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
      <TextInput className={cn("pl-9", className)} {...props} />
    </div>
  );
}

export function CheckboxField({ label, className, ...props }) {
  return (
    <label
      className={cn(
        "inline-flex items-center gap-2 text-body-sm text-foreground",
        className,
      )}
    >
      <input
        type="checkbox"
        className="h-4 w-4 rounded border-input text-primary"
        {...props}
      />
      <span>{label}</span>
    </label>
  );
}

export function RadioGroup({ name, options = [], className }) {
  return (
    <div className={cn("space-y-2", className)}>
      {options.map((option) => (
        <label
          key={option.value}
          className="inline-flex w-full items-center gap-2 text-body-sm"
        >
          <input
            type="radio"
            name={name}
            value={option.value}
            className="h-4 w-4 border-input text-primary"
          />
          <span>{option.label}</span>
        </label>
      ))}
    </div>
  );
}

export function SwitchField({ label, checked, onChange, className }) {
  return (
    <label className={cn("inline-flex items-center gap-3", className)}>
      <button
        type="button"
        role="switch"
        aria-checked={checked}
        onClick={() => onChange?.(!checked)}
        className={cn(
          "relative h-6 w-11 rounded-full border border-border transition-colors",
          checked ? "bg-primary" : "bg-muted",
        )}
      >
        <span
          className={cn(
            "absolute top-0.5 h-5 w-5 rounded-full bg-white transition-transform",
            checked ? "left-[22px]" : "left-0.5",
          )}
        />
      </button>
      <span className="text-body-sm text-foreground">{label}</span>
    </label>
  );
}

export function DateTimePickerPlaceholder({ label = "Date & Time" }) {
  return (
    <div className="rounded-[var(--radius-md)] border border-dashed border-input bg-surface px-3 py-2.5 text-body-sm text-muted-foreground">
      {label} picker placeholder
    </div>
  );
}
