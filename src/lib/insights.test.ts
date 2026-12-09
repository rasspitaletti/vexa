// Autoverificação rápida: `node --experimental-strip-types src/lib/insights.test.ts`
import assert from "node:assert/strict";
import { balanceSeries, categoryBreakdown, monthTotals } from "./insights.ts";
import type { Transaction } from "@/types/bank";

const now = new Date(2026, 10, 18, 12);
const tx = (daysAgo: number, direction: "entrada" | "saida", amount: number): Transaction => ({
  id: `${daysAgo}${direction}`,
  title: "t",
  category: "mercado",
  direction,
  amount,
  date: new Date(2026, 10, 18 - daysAgo, 10).toISOString(),
  method: "pix",
  authCode: "x",
});

const txs = [tx(0, "saida", 1000), tx(1, "entrada", 5000), tx(40, "saida", 999)];
assert.deepEqual(monthTotals(txs, now), { income: 5000, expense: 1000, net: 4000 });

const series = balanceSeries(txs, 10_000, 3, now);
// hoje: 10.000 · ontem (antes da saída de hoje): 11.000 · anteontem (antes da entrada): 6.000
assert.deepEqual(series.map((p) => p.value), [6000, 11000, 10000]);

assert.equal(categoryBreakdown(txs, now).total, 1000);
console.log("insights ok");
