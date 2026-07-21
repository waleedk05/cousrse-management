import { ImportError, ValidationError } from "@/db/helpers/errors";

export function parseCsvRows(csvText = "") {
  const lines = String(csvText).split(/\r?\n/).filter(Boolean);
  if (lines.length === 0) return [];

  const headers = lines[0].split(",").map((header) => header.trim());
  return lines.slice(1).map((line) => {
    const cells = line.split(",");
    return headers.reduce((acc, header, index) => {
      acc[header] = (cells[index] || "").trim();
      return acc;
    }, {});
  });
}

export function detectHeaders(rows = []) {
  if (!rows[0]) return [];
  return Object.keys(rows[0]);
}

export function validateCsvHeaders(headers = [], requiredHeaders = []) {
  const missing = requiredHeaders.filter((header) => !headers.includes(header));
  if (missing.length > 0) {
    throw new ValidationError(`CSV missing required headers: ${missing.join(", ")}`);
  }
}

export function findDuplicateRows(rows = [], keySelectors = []) {
  const seen = new Set();
  const duplicates = [];

  for (const row of rows) {
    const key = keySelectors.map((selector) => row[selector] || "").join("::");
    if (seen.has(key)) {
      duplicates.push(row);
    } else {
      seen.add(key);
    }
  }

  return duplicates;
}

export function toCsv(rows = []) {
  if (!Array.isArray(rows) || rows.length === 0) return "";

  const headers = Object.keys(rows[0]);
  const serializedRows = rows.map((row) =>
    headers
      .map((header) => {
        const value = row[header] ?? "";
        return `"${String(value).replaceAll('"', '""')}"`;
      })
      .join(","),
  );

  return [headers.join(","), ...serializedRows].join("\n");
}

export function safeImportSummary(totalRows, successfulRows, failedRows) {
  if (successfulRows + failedRows > totalRows) {
    throw new ImportError("Import summary is inconsistent");
  }

  return {
    totalRows,
    successfulRows,
    failedRows,
  };
}
