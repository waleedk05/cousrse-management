export function isNonEmptyString(value) {
  return typeof value === "string" && value.trim().length > 0;
}

export function clampNumber(value, min, max) {
  return Math.min(Math.max(value, min), max);
}
