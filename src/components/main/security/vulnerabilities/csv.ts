import type { Vulnerability } from "../types";
import { recordFields } from "./record-validation";
import { findingName, nextFindingId, type Translate } from "./workspace-model";

const fields = [
  "id",
  "name",
  "title",
  "severity",
  "status",
  "asset",
  "ip",
  "team",
  "owner",
  "handler",
  "riskSource",
  "riskContact",
  "task",
  "cve",
  "score",
  "created",
  "due",
  "notes",
  "description",
] as const;
const formula = /^[\s]*[=+\-@\t\r]/;

export function exportFindings(items: Vulnerability[], t: Translate) {
  const rows = [
    fields,
    ...items.map((item) =>
      fields.map((key) =>
        key === "name" ? findingName(item, t) : String(item[key] ?? ""),
      ),
    ),
  ];
  const csv =
    "\ufeff" +
    rows
      .map((row) =>
        row
          .map((value) => {
            const protectedValue =
              formula.test(value) || value.startsWith("'")
                ? "'" + value
                : value;
            return '"' + protectedValue.replaceAll('"', '""') + '"';
          })
          .join(","),
      )
      .join("\r\n");
  const url = URL.createObjectURL(
    new Blob([csv], { type: "text/csv;charset=utf-8" }),
  );
  const link = document.createElement("a");
  link.href = url;
  link.download = "vulnerabilities.csv";
  link.click();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

function readCsv(text: string) {
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let quoted = false;
  let closedQuote = false;
  const endCell = () => {
    row.push(cell);
    cell = "";
    closedQuote = false;
  };
  const endRow = () => {
    endCell();
    if (row.some((value) => value !== "")) rows.push(row);
    row = [];
  };
  for (let index = 0; index < text.length; index++) {
    const char = text[index];
    if (quoted) {
      if (char !== '"') cell += char;
      else if (text[index + 1] === '"') {
        cell += '"';
        index++;
      } else {
        quoted = false;
        closedQuote = true;
      }
      continue;
    }
    if (char === ",") endCell();
    else if (char === "\r" || char === "\n") {
      if (char === "\r" && text[index + 1] === "\n") index++;
      endRow();
    } else if (char === '"' && !cell && !closedQuote) quoted = true;
    else if (char === '"' || closedQuote)
      throw new Error("Invalid CSV quoting");
    else cell += char;
  }
  if (quoted) throw new Error("Unclosed quoted CSV field");
  endRow();
  return rows;
}

export function importFindings(text: string, existing: Vulnerability[]) {
  const [header, ...rows] = readCsv(text.replace(/^\ufeff/, ""));
  if (
    !header ||
    !rows.length ||
    !fields.slice(1).every((name) => header.includes(name))
  )
    throw new Error("Invalid CSV format");
  const items: Vulnerability[] = [];
  const ids = new Set(existing.map((item) => item.id));
  let skipped = 0;
  for (const row of rows) {
    if (row.length !== header.length) {
      skipped++;
      continue;
    }
    const record = Object.fromEntries(
      header.map((name, index) => {
        const value = row[index];
        const suffix = value.slice(1);
        return [
          name,
          value.startsWith("'") &&
          (suffix.startsWith("'") || formula.test(suffix))
            ? suffix
            : value,
        ];
      }),
    );
    const result = recordFields.safeParse({
      ...record,
      score: Number(record.score),
    });
    const id = record.id?.trim() || nextFindingId([...existing, ...items]);
    if (!result.success || ids.has(id) || !/^VUL-\d+$/.test(id)) {
      skipped++;
      continue;
    }
    ids.add(id);
    items.push({ id, ...result.data });
  }
  return { items, skipped };
}
