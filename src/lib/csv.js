// Reads a simple comma-separated file with a header row. All listed columns must be numbers
// unless they are named in textColumns.
export function readCsv(text, columns, textColumns = []) {
  const lines = text.replace(/^\uFEFF/, "").split(/\r?\n/).filter((l) => l.trim());
  const header = (lines.shift() || "").split(",").map((h) => h.trim().toLowerCase());
  const missing = columns.filter((c) => !header.includes(c));
  if (missing.length) throw new Error(`The file is missing these columns: ${missing.join(", ")}.`);
  if (!lines.length) throw new Error("The file has a header but no rows.");
  if (lines.length > 20000) throw new Error("The file has more than 20,000 rows. Split it and try again.");
  return lines.map((line, i) => {
    const cells = line.split(",");
    return Object.fromEntries(columns.map((c) => {
      const raw = (cells[header.indexOf(c)] ?? "").trim();
      if (textColumns.includes(c)) return [c, raw];
      const n = raw === "" ? NaN : Number(raw);
      if (!Number.isFinite(n)) throw new Error(`Row ${i + 2}: "${c}" is not a number.`);
      return [c, n];
    }));
  });
}
