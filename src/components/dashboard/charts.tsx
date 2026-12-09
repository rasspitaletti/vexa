"use client";

import { motion, useReducedMotion } from "motion/react";
import { useId, useState } from "react";
import { categoryLabel } from "@/data/mock";
import { formatBRL, formatDate, formatMonth } from "@/lib/format";
import type { Category, Cents } from "@/types/bank";

/** Área discreta do saldo nos últimos 30 dias, com leitura ao passar o ponteiro. */
export function BalanceTrend({ points, hidden }: { points: { date: Date; value: Cents }[]; hidden: boolean }) {
  const id = useId();
  const reduce = useReducedMotion();
  const [active, setActive] = useState<number | null>(null);
  const W = 600;
  const H = 150;
  const values = points.map((p) => p.value);
  const min = Math.min(...values);
  const max = Math.max(...values);
  const span = max - min || 1;
  const x = (i: number) => (i / (points.length - 1)) * W;
  const y = (v: number) => 12 + (1 - (v - min) / span) * (H - 24);
  const line = points.map((p, i) => `${i ? "L" : "M"}${x(i).toFixed(1)},${y(p.value).toFixed(1)}`).join(" ");
  const area = `${line} L${W},${H} L0,${H} Z`;
  const shown = active ?? points.length - 1;

  return (
    <div>
      <div className="mb-3 flex items-baseline justify-between gap-3">
        <p className="text-[13px] text-muted">{active === null ? "Saldo hoje" : formatDate(points[shown].date.toISOString())}</p>
        <p className="tnum text-sm font-semibold text-ink">{hidden ? "R$ •••" : formatBRL(points[shown].value)}</p>
      </div>
      <svg
        viewBox={`0 0 ${W} ${H}`}
        className="h-[150px] w-full touch-none overflow-visible"
        preserveAspectRatio="none"
        role="img"
        aria-label="Evolução do saldo nos últimos 30 dias"
        onPointerMove={(e) => {
          const r = e.currentTarget.getBoundingClientRect();
          setActive(Math.round(((e.clientX - r.left) / r.width) * (points.length - 1)));
        }}
        onPointerLeave={() => setActive(null)}
      >
        <defs>
          <linearGradient id={`${id}-fill`} x1="0" y1="0" x2="0" y2="1">
            <stop offset="0" stopColor="var(--accent)" stopOpacity="0.32" />
            <stop offset="1" stopColor="var(--accent)" stopOpacity="0" />
          </linearGradient>
        </defs>
        <path d={area} fill={`url(#${id}-fill)`} />
        <motion.path
          d={line}
          fill="none"
          stroke="var(--accent)"
          strokeWidth="2.5"
          vectorEffect="non-scaling-stroke"
          strokeLinejoin="round"
          initial={reduce ? false : { pathLength: 0 }}
          animate={{ pathLength: 1 }}
          transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1] }}
        />
        <line x1={x(shown)} x2={x(shown)} y1="0" y2={H} stroke="var(--line-strong)" vectorEffect="non-scaling-stroke" strokeDasharray="3 4" />
      </svg>
      <div className="mt-2 flex justify-between text-[11px] text-faint">
        <span>{formatDate(points[0].date.toISOString()).slice(0, 5)}</span>
        <span>Hoje</span>
      </div>
    </div>
  );
}

/** Entradas x saídas por mês (barras agrupadas). */
export function CashflowBars({ data, hidden }: { data: { month: Date; income: Cents; expense: Cents }[]; hidden: boolean }) {
  const reduce = useReducedMotion();
  const max = Math.max(...data.flatMap((d) => [d.income, d.expense]), 1);
  return (
    <div>
      <div className="flex h-[150px] items-end gap-3 sm:gap-5" role="img" aria-label="Entradas e saídas dos últimos seis meses">
        {data.map((d, i) => (
          <div key={d.month.toISOString()} className="group flex h-full flex-1 flex-col justify-end">
            <div className="flex h-full items-end justify-center gap-1">
              {(["income", "expense"] as const).map((k) => (
                <motion.div
                  key={k}
                  title={hidden ? undefined : `${k === "income" ? "Entradas" : "Saídas"}: ${formatBRL(d[k])}`}
                  className={k === "income" ? "w-full max-w-[14px] rounded-full bg-accent" : "w-full max-w-[14px] rounded-full bg-surface-3"}
                  style={{ height: `${Math.max((d[k] / max) * 100, 3)}%`, transformOrigin: "bottom" }}
                  initial={reduce ? false : { scaleY: 0 }}
                  animate={{ scaleY: 1 }}
                  transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay: i * 0.05 }}
                />
              ))}
            </div>
          </div>
        ))}
      </div>
      <div className="mt-2.5 flex gap-3 sm:gap-5">
        {data.map((d, i) => (
          <span key={d.month.toISOString()} className={`flex-1 text-center text-[11px] capitalize ${i === data.length - 1 ? "font-semibold text-ink" : "text-faint"}`}>
            {formatMonth(d.month)}
          </span>
        ))}
      </div>
      <div className="mt-4 flex gap-5 text-[12px] text-muted">
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-accent" aria-hidden /> Entradas
        </span>
        <span className="flex items-center gap-2">
          <span className="size-2 rounded-full bg-surface-3 ring-1 ring-line-strong" aria-hidden /> Saídas
        </span>
      </div>
    </div>
  );
}

export function CategoryBars({ items, hidden }: { items: { category: Category; amount: Cents; share: number }[]; hidden: boolean }) {
  const reduce = useReducedMotion();
  if (!items.length) return <p className="py-6 text-center text-sm text-muted">Nenhum gasto neste mês ainda.</p>;
  return (
    <ul className="flex flex-col gap-4">
      {items.slice(0, 5).map((it, i) => (
        <li key={it.category}>
          <div className="mb-1.5 flex justify-between gap-3 text-sm">
            <span className="font-medium text-ink">{categoryLabel[it.category]}</span>
            <span className="tnum text-muted">
              {hidden ? "R$ •••" : formatBRL(it.amount)} <span className="text-faint">· {Math.round(it.share * 100)}%</span>
            </span>
          </div>
          <div className="h-1.5 overflow-hidden rounded-full bg-surface-2">
            <motion.div
              className="h-full origin-left rounded-full bg-accent"
              style={{ width: `${Math.max(it.share * 100, 2)}%`, opacity: 1 - i * 0.14 }}
              initial={reduce ? false : { scaleX: 0 }}
              animate={{ scaleX: 1 }}
              transition={{ duration: 0.7, ease: [0.23, 1, 0.32, 1], delay: 0.1 + i * 0.05 }}
            />
          </div>
        </li>
      ))}
    </ul>
  );
}
