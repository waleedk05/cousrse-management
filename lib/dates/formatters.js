import { format } from "date-fns";

export function formatDate(value, pattern = "MMM d, yyyy") {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return format(date, pattern);
}

export function formatTime(value, pattern = "hh:mm a") {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return format(date, pattern);
}

export function formatDateTime(value, pattern = "MMM d, yyyy · hh:mm a") {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return "--";
  return format(date, pattern);
}
