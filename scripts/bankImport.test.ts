/**
 * Checks for the bank file reader and the monthly totals.
 * Run with: npm test   (needs Node 22.18 or newer, which runs TypeScript directly)
 */
import {
  readBankFile,
  parseAmount,
  parseDate,
  splitDuplicates,
  flipTypes,
  guessCategory,
} from "../client/lib/bankImport.ts";
import { getMonthlyTotals, niceMax } from "../client/lib/monthly.ts";
import assert from "node:assert/strict";

const day = (iso: string) => {
  const d = new Date(iso);
  return `${d.getFullYear()}-${d.getMonth() + 1}-${d.getDate()}`;
};

// RBC style
const rbc = `Account Type,Account Number,Transaction Date,Cheque Number,Description 1,Description 2,CAD$,USD$
Chequing,01234-5678901,12/3/2026,,"TIM HORTONS #123","TORONTO, ON",-4.25,
Chequing,01234-5678901,12/15/2026,,PAYROLL DEPOSIT,EXAMPLE EMPLOYER,850.00,
Chequing,01234-5678901,12/20/2026,,PRESTO FARE,,-3.30,
`;
let r = readBankFile(rbc);
assert.equal(r.rows.length, 3);
assert.equal(r.rows[0].description, "TIM HORTONS #123 TORONTO, ON");
assert.equal(r.rows[0].type, "expense");
assert.equal(r.rows[0].amount, 4.25);
assert.equal(r.rows[0].category, "food");
assert.equal(day(r.rows[0].date), "2026-12-3");
assert.equal(r.rows[1].type, "income");
assert.equal(r.rows[1].category, "other");
assert.equal(r.rows[2].category, "transport");
assert.ok(r.hadHeader);

// TD style, no header: date, description, withdrawal, deposit, balance
const td2 = `12/01/2026,NETFLIX.COM,16.99,,1200.00
12/02/2026,E-TRANSFER RECEIVED,,50.00,1250.00
12/05/2026,AMAZON.CA,"1,234.50",,15.50
12/06/2026,ROGERS WIRELESS,60.00,,-44.50
`;
r = readBankFile(td2);
assert.equal(r.hadHeader, false);
assert.equal(r.rows.length, 4);
assert.deepEqual(
  r.rows.map((x) => [x.type, x.amount, x.category]),
  [
    ["expense", 16.99, "entertainment"],
    ["income", 50, "other"],
    ["expense", 1234.5, "shopping"],
    ["expense", 60, "bills"],
  ],
);

// Day-first dates, semicolons, comma decimals
const eu = `Date;Description;Amount
25/12/2026;Cafe Nero;-3,50
03/12/2026;Salary;1000,00
`;
r = readBankFile(eu);
assert.equal(day(r.rows[0].date), "2026-12-25");
assert.equal(day(r.rows[1].date), "2026-12-3");
assert.equal(r.rows[0].amount, 3.5);
assert.equal(r.rows[0].type, "expense");

// Preamble lines, ISO dates, debit/credit headers, balance ignored, total line skipped
const pre = `Account summary for chequing
Generated Dec 25 2026

Date,Transaction,Debit,Credit,Balance
2026-12-10,DOORDASH*SUBWAY,22.10,,500.00
2026-12-11,Deposit,,100.00,600.00
Total,,22.10,100.00,
`;
r = readBankFile(pre);
assert.equal(r.rows.length, 2);
assert.equal(r.skippedLines, 1);
assert.equal(r.rows[0].category, "food");
assert.equal(r.rows[1].type, "income");

// Credit card with positive charges, and a type column
const cc = `Posted Date,Payee,Amount,Type
"Dec 22, 2026","SHOPPERS DRUG MART",12.99,DEBIT
"Dec 23, 2026","PAYMENT THANK YOU",100.00,CREDIT
`;
r = readBankFile(cc);
assert.deepEqual(
  r.rows.map((x) => x.type),
  ["expense", "income"],
);
assert.equal(r.rows[0].category, "health");
// Flip
const flipped = flipTypes(r.rows);
assert.deepEqual(
  flipped.map((x) => x.type),
  ["income", "expense"],
);

// Amount parsing
assert.equal(parseAmount("$1,234.56"), 1234.56);
assert.equal(parseAmount("(12.50)"), -12.5);
assert.equal(parseAmount("12.50-"), -12.5);
assert.equal(parseAmount("abc"), null);
assert.equal(parseAmount("12.00 DR"), -12);
assert.equal(parseDate("20261225")?.day, 25);
assert.equal(parseDate("25-Dec-2026")?.month, 12);
assert.equal(parseDate("2/30/2026"), null);
assert.equal(guessCategory("CURRENT ACCOUNT FEE"), "other");
assert.equal(guessCategory("RENT JAN"), "bills");

// Duplicates
r = readBankFile(rbc);
const existing = [{ id: "1", createdAt: "", ...r.rows[0] }];
const dup = splitDuplicates(r.rows, existing as any);
assert.equal(dup.duplicates, 1);
assert.equal(dup.fresh.length, 2);
const twice = splitDuplicates([r.rows[0], r.rows[0]], existing as any);
assert.equal(twice.fresh.length, 1);

// Errors
assert.throws(() => readBankFile("hello\nworld"));
assert.throws(() => readBankFile(""));

// Monthly totals
const tx = [
  {
    id: "a",
    amount: 10,
    type: "expense",
    category: "food",
    description: "",
    date: new Date(2026, 11, 3, 12).toISOString(),
    createdAt: "",
  },
  {
    id: "b",
    amount: 100,
    type: "income",
    category: "other",
    description: "",
    date: new Date(2026, 10, 30, 12).toISOString(),
    createdAt: "",
  },
  {
    id: "c",
    amount: 5,
    type: "expense",
    category: "food",
    description: "",
    date: new Date(2026, 5, 1, 12).toISOString(),
    createdAt: "",
  },
];
const m = getMonthlyTotals(tx as any, 6, new Date(2026, 11, 25));
assert.deepEqual(
  m.map((x) => x.label),
  ["Jul", "Aug", "Sep", "Oct", "Nov", "Dec"],
);
assert.equal(m[5].expenses, 10);
assert.equal(m[4].income, 100);
assert.equal(m[5].longLabel, "December 2026");
assert.equal(
  m.reduce((s, x) => s + x.expenses, 0),
  10,
); // June is outside the window
const jan = getMonthlyTotals([], 6, new Date(2027, 0, 5));
assert.deepEqual(
  jan.map((x) => x.key),
  ["2026-08", "2026-09", "2026-10", "2026-11", "2026-12", "2027-01"],
);
assert.equal(niceMax(0), 100);
assert.equal(niceMax(87), 100);
assert.equal(niceMax(1234), 2000);
assert.equal(niceMax(200), 200);
console.log("all checks passed");
