// CSV for the admin exports. Opens cleanly in Excel and Google Sheets.

/**
 * One cell. Quotes when needed, and defuses formulas: a cell a customer typed that starts
 * with = + - @ (or a tab/CR) would run as a formula in a spreadsheet, so it gets a leading '.
 */
export function cell(v: unknown): string {
  let s = v instanceof Date ? v.toISOString() : v === null || v === undefined ? "" : String(v);
  if (/^[=+\-@\t\r]/.test(s) && !/^-?\d+(\.\d+)?$/.test(s)) s = `'${s}`;
  return /[",\r\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
}

/** Rows of objects → CSV text with a header row, in the given column order. */
export function toCsv<T extends Record<string, unknown>>(rows: T[], columns: { key: keyof T; label: string }[]): string {
  const head = columns.map((c) => cell(c.label)).join(",");
  const body = rows.map((r) => columns.map((c) => cell(r[c.key])).join(","));
  // BOM so Excel reads ₹ and Indian names as UTF-8
  return "﻿" + [head, ...body].join("\r\n") + "\r\n";
}
