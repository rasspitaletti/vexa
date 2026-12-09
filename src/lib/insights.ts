/** Regras de apresentação (derivações para gráficos e resumos). Puras e testáveis. */
import type { Category, Cents, Transaction } from "@/types/bank";

const sameMonth = (iso: string, ref: Date, offset = 0) => {
  const d = new Date(iso);
  const t = new Date(ref.getFullYear(), ref.getMonth() - offset, 1);
  return d.getFullYear() === t.getFullYear() && d.getMonth() === t.getMonth();
};

export function monthTotals(txs: Transaction[], now = new Date(), offset = 0) {
  let income = 0;
  let expense = 0;
  for (const t of txs) {
    if (!sameMonth(t.date, now, offset)) continue;
    if (t.direction === "entrada") income += t.amount;
    else expense += t.amount;
  }
  return { income, expense, net: income - expense };
}

/** Saldo ao fim de cada um dos últimos `days` dias, reconstruído a partir do saldo atual. */
export function balanceSeries(txs: Transaction[], balance: Cents, days = 30, now = new Date()) {
  const end = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1).getTime();
  const points: { date: Date; value: Cents }[] = [];
  let running = balance;
  let i = 0;
  const sorted = [...txs].sort((a, b) => +new Date(b.date) - +new Date(a.date));
  for (let d = 0; d < days; d++) {
    const dayEnd = end - d * 86_400_000;
    // Desfaz as transações posteriores ao fim deste dia.
    while (i < sorted.length && +new Date(sorted[i].date) >= dayEnd) {
      const t = sorted[i++];
      running += t.direction === "entrada" ? -t.amount : t.amount;
    }
    points.push({ date: new Date(dayEnd - 1), value: running });
  }
  return points.reverse();
}

export function monthlyFlow(txs: Transaction[], months = 6, now = new Date()) {
  return Array.from({ length: months }, (_, k) => {
    const offset = months - 1 - k;
    return { month: new Date(now.getFullYear(), now.getMonth() - offset, 1), ...monthTotals(txs, now, offset) };
  });
}

export function categoryBreakdown(txs: Transaction[], now = new Date()) {
  const map = new Map<Category, Cents>();
  for (const t of txs) {
    if (t.direction !== "saida" || !sameMonth(t.date, now)) continue;
    map.set(t.category, (map.get(t.category) ?? 0) + t.amount);
  }
  const total = [...map.values()].reduce((a, b) => a + b, 0);
  return {
    total,
    items: [...map].map(([category, amount]) => ({ category, amount, share: total ? amount / total : 0 })).sort((a, b) => b.amount - a.amount),
  };
}
