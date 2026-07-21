export function toCsv(rows = []) {
  if (!Array.isArray(rows) || rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const lines = rows.map((row) =>
    headers
      .map((header) => {
        const value = row[header] ?? "";
        const safe = String(value).replaceAll('"', '""');
        return `"${safe}"`;
      })
      .join(","),
  );

  return [headers.join(","), ...lines].join("\n");
}
