import { format, parseISO } from "date-fns";

export function nowIso() {
  return new Date().toISOString();
}

export function toSqlDate(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return format(date, "yyyy-MM-dd");
}

export function toSqlTime(value) {
  const date = value instanceof Date ? value : new Date(value);
  if (Number.isNaN(date.getTime())) return null;
  return format(date, "HH:mm:ss");
}

export function safeParseIso(value) {
  if (!value) return null;
  try {
    return parseISO(value);
  } catch {
    return null;
  }
}
