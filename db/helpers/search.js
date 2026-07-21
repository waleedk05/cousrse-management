export function buildLikePattern(value) {
  const normalized = String(value || "").trim();
  return `%${normalized.replaceAll("%", "")}%`;
}

export function normalizeSearchTerm(value) {
  return String(value || "").trim();
}
