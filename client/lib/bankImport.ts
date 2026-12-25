/**
 * Reads a spreadsheet file (.csv) exported from a bank or credit card
 * website and turns its rows into transactions for the app.
 *
 * Banks lay these files out differently, so the reader looks for the
 * columns it needs by their header names (date, description, amount,
 * or separate withdrawal and deposit columns). When a file has no header
 * row, as some banks' files don't, it works the columns out from what
 * the cells hold.
 */
import type {
  CategoryType,
  Transaction,
  TransactionType,
} from "@/types/budget";

export interface ImportedRow {
  /** Date at noon local time, as an ISO string, so it never shifts a day. */
  date: string;
  description: string;
  amount: number;
  type: TransactionType;
  category: CategoryType;
}

export interface ImportResult {
  rows: ImportedRow[];
  /** Lines that had no usable date or amount, such as totals or notes. */
  skippedLines: number;
  /** True when the file had a header row that named its columns. */
  hadHeader: boolean;
  /** Plain-language note on how the amounts were read. */
  amountNote: string;
}

export class ImportError extends Error {}

// ---------------------------------------------------------------------------
// Splitting the file into rows and cells
// ---------------------------------------------------------------------------

function detectDelimiter(text: string): string {
  const firstLines = text
    .split(/\r?\n/)
    .filter((l) => l.trim())
    .slice(0, 10);
  const candidates = [",", ";", "\t"];
  let best = ",";
  let bestCount = 0;
  for (const delimiter of candidates) {
    let count = 0;
    for (const line of firstLines) {
      let inQuotes = false;
      for (const ch of line) {
        if (ch === '"') inQuotes = !inQuotes;
        else if (ch === delimiter && !inQuotes) count++;
      }
    }
    if (count > bestCount) {
      best = delimiter;
      bestCount = count;
    }
  }
  return best;
}

/** Splits spreadsheet text into rows of cells, following quoted cells. */
export function parseCsv(text: string): string[][] {
  const clean = text.replace(/^\uFEFF/, "");
  const delimiter = detectDelimiter(clean);
  const rows: string[][] = [];
  let row: string[] = [];
  let cell = "";
  let inQuotes = false;

  for (let i = 0; i < clean.length; i++) {
    const ch = clean[i];
    if (inQuotes) {
      if (ch === '"') {
        if (clean[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        cell += ch;
      }
    } else if (ch === '"') {
      inQuotes = true;
    } else if (ch === delimiter) {
      row.push(cell.trim());
      cell = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && clean[i + 1] === "\n") i++;
      row.push(cell.trim());
      rows.push(row);
      row = [];
      cell = "";
    } else {
      cell += ch;
    }
  }
  if (cell.length > 0 || row.length > 0) {
    row.push(cell.trim());
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c !== ""));
}

// ---------------------------------------------------------------------------
// Reading amounts and dates
// ---------------------------------------------------------------------------

/** Reads "$1,234.56", "-12.50", "(12.50)", "12.50-" or "12,50". */
export function parseAmount(raw: string): number | null {
  if (!raw) return null;
  let s = raw.trim().toUpperCase();
  let negative = false;

  if (/^\(.*\)$/.test(s)) {
    negative = true;
    s = s.slice(1, -1);
  }
  if (/\bDR$/.test(s)) {
    negative = true;
    s = s.replace(/\s*DR$/, "");
  } else if (/\bCR$/.test(s)) {
    s = s.replace(/\s*CR$/, "");
  }
  s = s.replace(/CAD|USD|\$|\s/g, "");
  if (s.endsWith("-")) {
    negative = true;
    s = s.slice(0, -1);
  }
  if (s.startsWith("-")) {
    negative = !negative;
    s = s.slice(1);
  } else if (s.startsWith("+")) {
    s = s.slice(1);
  }

  if (/^\d+,\d{1,2}$/.test(s)) {
    // A comma used as the decimal mark, as in "12,50".
    s = s.replace(",", ".");
  } else {
    s = s.replace(/,/g, "");
  }
  if (!/^\d*\.?\d+$/.test(s)) return null;

  const value = parseFloat(s);
  if (isNaN(value)) return null;
  return negative ? -value : value;
}

const MONTHS: Record<string, number> = {
  jan: 1,
  feb: 2,
  mar: 3,
  apr: 4,
  may: 5,
  jun: 6,
  jul: 7,
  aug: 8,
  sep: 9,
  oct: 10,
  nov: 11,
  dec: 12,
};

type DateOrder = "monthFirst" | "dayFirst";

interface DateParts {
  year: number;
  month: number;
  day: number;
}

function validParts(
  year: number,
  month: number,
  day: number,
): DateParts | null {
  if (year < 100) year += 2000;
  if (month < 1 || month > 12 || day < 1 || day > 31) return null;
  const d = new Date(year, month - 1, day);
  if (d.getMonth() !== month - 1) return null;
  return { year, month, day };
}

/** Reads the common date styles banks use. */
export function parseDate(
  raw: string,
  order: DateOrder = "monthFirst",
): DateParts | null {
  if (!raw) return null;
  const s = raw.trim();
  let m: RegExpMatchArray | null;

  // 2026-12-25, 2026/12/25, 2026.12.25 (may be followed by a time)
  if ((m = s.match(/^(\d{4})[-/.](\d{1,2})[-/.](\d{1,2})(?:$|[\sT])/))) {
    return validParts(+m[1], +m[2], +m[3]);
  }
  // 20261225
  if ((m = s.match(/^(\d{4})(\d{2})(\d{2})$/))) {
    return validParts(+m[1], +m[2], +m[3]);
  }
  // 12/25/2026 or 25/12/2026, with a 2 or 4 digit year
  if ((m = s.match(/^(\d{1,2})[-/.](\d{1,2})[-/.](\d{2}|\d{4})(?:$|\s)/))) {
    const a = +m[1];
    const b = +m[2];
    return order === "dayFirst"
      ? validParts(+m[3], b, a)
      : validParts(+m[3], a, b);
  }
  // Dec 25, 2026 or December 25 2026
  if ((m = s.match(/^([A-Za-z]{3,9})\.?\s+(\d{1,2}),?\s+(\d{2,4})/))) {
    const month = MONTHS[m[1].toLowerCase().slice(0, 3)];
    if (month) return validParts(+m[3], month, +m[2]);
  }
  // 25 Dec 2026 or 25-Dec-2026
  if ((m = s.match(/^(\d{1,2})[\s-]([A-Za-z]{3,9})\.?[\s-,]+(\d{2,4})/))) {
    const month = MONTHS[m[2].toLowerCase().slice(0, 3)];
    if (month) return validParts(+m[3], month, +m[1]);
  }
  return null;
}

/** Works out whether dates like 03/04/2026 put the month or the day first. */
function detectDateOrder(cells: string[]): DateOrder {
  for (const cell of cells) {
    const m = cell.trim().match(/^(\d{1,2})[-/.](\d{1,2})[-/.]\d{2,4}/);
    if (!m) continue;
    if (+m[1] > 12) return "dayFirst";
    if (+m[2] > 12) return "monthFirst";
  }
  return "monthFirst";
}

function toIsoNoon(parts: DateParts): string {
  return new Date(parts.year, parts.month - 1, parts.day, 12).toISOString();
}

// ---------------------------------------------------------------------------
// Guessing a category from the description
// ---------------------------------------------------------------------------

const CATEGORY_WORDS: [CategoryType, string[]][] = [
  [
    "health",
    [
      "pharma",
      "shoppers drug",
      "rexall",
      "dental",
      "dentist",
      "clinic",
      "optical",
      "physio",
      "medical",
    ],
  ],
  [
    "education",
    [
      "mcmaster",
      "university",
      "college",
      "tuition",
      "bookstore",
      "textbook",
      "coursera",
      "udemy",
      "school",
    ],
  ],
  [
    "bills",
    [
      "rogers",
      "bell canada",
      "telus",
      "fido",
      "koodo",
      "freedom mobile",
      "virgin plus",
      "hydro",
      "alectra",
      "enbridge",
      "insurance",
      "rent",
      "utility",
      "internet",
      "phone bill",
    ],
  ],
  [
    "entertainment",
    [
      "netflix",
      "spotify",
      "disney",
      "crave",
      "cineplex",
      "steam",
      "playstation",
      "xbox",
      "nintendo",
      "apple music",
      "youtube",
      "prime video",
      "twitch",
      "ticketmaster",
      "concert",
      "cinema",
    ],
  ],
  [
    "transport",
    [
      "presto",
      "go transit",
      "metrolinx",
      "ttc",
      "brampton transit",
      "miway",
      "uber trip",
      "uber *trip",
      "lyft",
      "taxi",
      "esso",
      "petro",
      "shell",
      "pioneer",
      "ultramar",
      "gas station",
      "parking",
      "via rail",
      "air canada",
      "westjet",
    ],
  ],
  [
    "food",
    [
      "tim hortons",
      "starbucks",
      "mcdonald",
      "subway",
      "a&w",
      "wendy",
      "burger",
      "pizza",
      "domino",
      "kfc",
      "popeyes",
      "chipotle",
      "restaurant",
      "cafe",
      "coffee",
      "uber eats",
      "ubereats",
      "doordash",
      "skipthedishes",
      "skip the dishes",
      "grocery",
      "loblaw",
      "no frills",
      "nofrills",
      "metro",
      "sobeys",
      "freshco",
      "food basics",
      "fortinos",
      "farm boy",
      "t&t",
      "longo",
      "bakery",
      "sweets",
    ],
  ],
  [
    "shopping",
    [
      "amazon",
      "walmart",
      "costco",
      "winners",
      "marshalls",
      "homesense",
      "canadian tire",
      "best buy",
      "ikea",
      "dollarama",
      "sephora",
      "h&m",
      "zara",
      "uniqlo",
      "indigo",
      "apple store",
      "store",
      "shop",
    ],
  ],
];

// Each word must start a word in the description, so "rent" matches
// "RENT JAN" but not "CURRENT".
const CATEGORY_PATTERNS: [CategoryType, RegExp][] = CATEGORY_WORDS.map(
  ([category, words]) => [
    category,
    new RegExp(
      "(^|[^a-z0-9])(" +
        words.map((w) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")).join("|") +
        ")",
    ),
  ],
);

export function guessCategory(description: string): CategoryType {
  const text = description.toLowerCase();
  for (const [category, pattern] of CATEGORY_PATTERNS) {
    if (pattern.test(text)) return category;
  }
  return "other";
}

// ---------------------------------------------------------------------------
// Finding the columns
// ---------------------------------------------------------------------------

interface ColumnMap {
  date: number;
  description: number[];
  amount: number[];
  debit: number | null;
  credit: number | null;
  typeColumn: number | null;
}

function findHeaderRow(rows: string[][]): number {
  const limit = Math.min(rows.length, 15);
  for (let i = 0; i < limit; i++) {
    const cells = rows[i].map((c) => c.toLowerCase());
    const hasDate = cells.some((c) => c.includes("date"));
    const hasMoney = cells.some((c) =>
      /amount|debit|credit|withdraw|deposit|cad|usd|\$|money|value/.test(c),
    );
    const anyDateValue = rows[i].some((c) => parseDate(c) !== null);
    if (hasDate && hasMoney && !anyDateValue) return i;
  }
  return -1;
}

function mapFromHeader(header: string[]): ColumnMap | null {
  const h = header.map((c) => c.toLowerCase().trim());
  const used = new Set<number>();

  const pick = (test: (c: string) => boolean): number => {
    const index = h.findIndex((c, i) => !used.has(i) && test(c));
    if (index >= 0) used.add(index);
    return index;
  };

  let date = pick((c) => c.includes("date") && c.includes("transaction"));
  if (date < 0) date = pick((c) => c.includes("date"));
  if (date < 0) return null;

  // Skip balance columns so they are never read as amounts.
  h.forEach((c, i) => {
    if (c.includes("balance")) used.add(i);
  });

  const debit = pick((c) =>
    /debit|withdraw|money out|paid out|charges?$/.test(c),
  );
  const credit = pick((c) => /credit|deposit|money in|paid in/.test(c));

  const amount: number[] = [];
  let a: number;
  while ((a = pick((c) => /amount|^cad\$?$|^\$$|^value$|cad\$/.test(c))) >= 0) {
    amount.push(a);
  }
  while ((a = pick((c) => /^usd\$?$/.test(c))) >= 0) {
    amount.push(a);
  }

  const typeColumn = pick(
    (c) =>
      !c.includes("account") &&
      (/^(transaction )?type$/.test(c) ||
        c === "debit/credit" ||
        c === "dr/cr"),
  );

  const description: number[] = [];
  let d: number;
  while (
    (d = pick((c) =>
      /desc|memo|payee|details|narrative|merchant|name|particulars|reference|^transaction$/.test(
        c,
      ),
    )) >= 0
  ) {
    description.push(d);
  }
  if (description.length === 0) {
    // No column is named like a description, so use whatever is left.
    h.forEach((_, i) => {
      if (!used.has(i)) description.push(i);
    });
  }

  if (amount.length === 0 && debit < 0 && credit < 0) return null;

  return {
    date,
    description,
    amount,
    debit: debit >= 0 ? debit : null,
    credit: credit >= 0 ? credit : null,
    typeColumn: typeColumn >= 0 ? typeColumn : null,
  };
}

function mapWithoutHeader(rows: string[][]): ColumnMap | null {
  const sample = rows.slice(0, 30);
  const width = Math.max(...sample.map((r) => r.length));
  let date = -1;
  const numeric: number[] = [];
  const text: number[] = [];

  for (let col = 0; col < width; col++) {
    const cells = sample.map((r) => r[col] ?? "").filter((c) => c !== "");
    if (cells.length === 0) {
      continue;
    }
    const dates = cells.filter((c) => parseDate(c) !== null).length;
    const numbers = cells.filter((c) => parseAmount(c) !== null).length;
    if (date < 0 && dates / cells.length >= 0.8) {
      date = col;
    } else if (numbers / cells.length >= 0.8) {
      numeric.push(col);
    } else {
      text.push(col);
    }
  }
  if (date < 0 || numeric.length === 0) return null;

  // A column only filled on some rows, beside another filled on the rest,
  // is a withdrawal and deposit pair, as in TD's files.
  const fillRate = (col: number) =>
    sample.filter((r) => (r[col] ?? "") !== "").length / sample.length;

  if (
    numeric.length >= 2 &&
    fillRate(numeric[0]) < 0.95 &&
    fillRate(numeric[1]) < 0.95
  ) {
    return {
      date,
      description: text,
      amount: [],
      debit: numeric[0],
      credit: numeric[1],
      typeColumn: null,
    };
  }
  return {
    date,
    description: text,
    amount: [numeric[0]],
    debit: null,
    credit: null,
    typeColumn: null,
  };
}

// ---------------------------------------------------------------------------
// Putting it together
// ---------------------------------------------------------------------------

/** Reads a bank's spreadsheet text into rows ready to save. */
export function readBankFile(text: string): ImportResult {
  const rows = parseCsv(text);
  if (rows.length === 0) {
    throw new ImportError("This file is empty.");
  }

  const headerIndex = findHeaderRow(rows);
  const map =
    headerIndex >= 0
      ? mapFromHeader(rows[headerIndex])
      : mapWithoutHeader(rows);
  if (!map) {
    throw new ImportError(
      "This file doesn't seem to have a date column and an amount column.",
    );
  }

  const body = rows.slice(headerIndex + 1);
  const order = detectDateOrder(body.map((r) => r[map.date] ?? ""));
  const result: ImportedRow[] = [];
  let skipped = 0;

  for (const r of body) {
    const parts = parseDate(r[map.date] ?? "", order);
    if (!parts) {
      skipped++;
      continue;
    }

    let signed: number | null = null;
    if (map.debit !== null || map.credit !== null) {
      const out = map.debit !== null ? parseAmount(r[map.debit] ?? "") : null;
      const inn = map.credit !== null ? parseAmount(r[map.credit] ?? "") : null;
      if (out !== null && out !== 0) signed = -Math.abs(out);
      else if (inn !== null && inn !== 0) signed = Math.abs(inn);
    }
    if (signed === null) {
      for (const col of map.amount) {
        const value = parseAmount(r[col] ?? "");
        if (value !== null) {
          signed = value;
          break;
        }
      }
    }
    if (signed === null || signed === 0) {
      skipped++;
      continue;
    }

    if (map.typeColumn !== null) {
      const kind = (r[map.typeColumn] ?? "").toLowerCase();
      if (/debit|withdraw|^dr$/.test(kind)) signed = -Math.abs(signed);
      else if (/credit|deposit|^cr$/.test(kind)) signed = Math.abs(signed);
    }

    const description =
      map.description
        .map((col) => r[col] ?? "")
        .filter((c) => c !== "")
        .join(" ")
        .replace(/\s+/g, " ")
        .trim()
        .slice(0, 80) || "Imported";

    const type: TransactionType = signed < 0 ? "expense" : "income";
    result.push({
      date: toIsoNoon(parts),
      description,
      amount: Math.round(Math.abs(signed) * 100) / 100,
      type,
      category: type === "expense" ? guessCategory(description) : "other",
    });
  }

  if (result.length === 0) {
    throw new ImportError("No transactions were found in this file.");
  }

  const amountNote =
    map.debit !== null || map.credit !== null
      ? "Withdrawals are counted as spending and deposits as income."
      : "Amounts below zero are counted as spending and amounts above zero as income.";

  return {
    rows: result,
    skippedLines: skipped,
    hadHeader: headerIndex >= 0,
    amountNote,
  };
}

/** Swaps spending and income, for files that show spending as positive. */
export function flipTypes(rows: ImportedRow[]): ImportedRow[] {
  return rows.map((row) => {
    const type: TransactionType = row.type === "expense" ? "income" : "expense";
    return {
      ...row,
      type,
      category: type === "expense" ? guessCategory(row.description) : "other",
    };
  });
}

function dayKey(iso: string): string {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
}

function matchKey(t: {
  date: string;
  amount: number;
  type: TransactionType;
  description: string;
}): string {
  return [
    dayKey(t.date),
    t.amount.toFixed(2),
    t.type,
    t.description.toLowerCase().trim(),
  ].join("|");
}

/**
 * Splits imported rows into new ones and ones already saved, so the same
 * file can be imported twice without doubling anything. Two identical
 * coffees on one day in the file both count, unless both are saved already.
 */
export function splitDuplicates(
  rows: ImportedRow[],
  existing: Transaction[],
): { fresh: ImportedRow[]; duplicates: number } {
  const counts: Record<string, number> = {};
  for (const t of existing) {
    const key = matchKey(t);
    counts[key] = (counts[key] || 0) + 1;
  }
  const fresh: ImportedRow[] = [];
  let duplicates = 0;
  for (const row of rows) {
    const key = matchKey(row);
    if (counts[key]) {
      counts[key]--;
      duplicates++;
    } else {
      fresh.push(row);
    }
  }
  return { fresh, duplicates };
}
