"use client";

import { motion, useReducedMotion } from "motion/react";
import { categoryLabel } from "@/data/mock";
import { formatDayLabel, formatTime } from "@/lib/format";
import { useBank } from "@/store/bank-store";
import type { Transaction } from "@/types/bank";
import { Amount } from "@/components/ui/money";
import { CategoryIcon } from "./category-icon";

export function TransactionRow({ tx, onSelect }: { tx: Transaction; onSelect: (tx: Transaction) => void }) {
  const { balanceVisible } = useBank();
  return (
    <button
      type="button"
      onClick={() => onSelect(tx)}
      className="press group flex w-full items-center gap-3.5 rounded-2xl px-2 py-2.5 text-left hover:bg-surface-2 md:px-3"
    >
      <CategoryIcon category={tx.category} direction={tx.direction} />
      <span className="min-w-0 flex-1">
        <span className="block truncate text-[15px] font-semibold text-ink">{tx.counterparty && tx.method === "pix" ? tx.counterparty : tx.title}</span>
        <span className="mt-0.5 block truncate text-[13px] text-muted">
          {tx.method === "pix" ? tx.title : categoryLabel[tx.category]} · {formatTime(tx.date)}
          {tx.simulated && <span className="ml-1.5 rounded-md bg-accent-soft px-1.5 py-px text-[11px] font-semibold text-accent">simulada</span>}
        </span>
      </span>
      <Amount value={tx.amount} direction={tx.direction} hidden={!balanceVisible} className="text-[15px]" />
    </button>
  );
}

/** Lista agrupada por dia ("Hoje", "Ontem", "12 de novembro"). */
export function TransactionList({ items, onSelect, grouped = true }: { items: Transaction[]; onSelect: (tx: Transaction) => void; grouped?: boolean }) {
  const reduce = useReducedMotion();
  const groups = new Map<string, Transaction[]>();
  for (const tx of items) {
    const key = grouped ? formatDayLabel(tx.date) : "";
    groups.set(key, [...(groups.get(key) ?? []), tx]);
  }

  let index = 0;
  return (
    <div className="flex flex-col gap-4">
      {[...groups].map(([day, txs]) => (
        <section key={day || "all"} aria-label={day || undefined}>
          {day && <h3 className="mb-1 px-2 text-[12px] font-semibold tracking-wide text-faint uppercase md:px-3">{day}</h3>}
          <ul>
            {txs.map((tx) => (
              <motion.li
                key={tx.id}
                initial={reduce ? false : { opacity: 0, y: 6 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ duration: 0.28, ease: [0.23, 1, 0.32, 1], delay: Math.min(index++, 10) * 0.03 }}
              >
                <TransactionRow tx={tx} onSelect={onSelect} />
              </motion.li>
            ))}
          </ul>
        </section>
      ))}
    </div>
  );
}
