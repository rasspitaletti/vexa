"use client";

import { SearchX, Search, X } from "lucide-react";
import { useDeferredValue, useMemo, useState } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { TransactionDetail } from "@/components/transactions/transaction-detail";
import { TransactionList } from "@/components/transactions/transaction-list";
import { Button } from "@/components/ui/button";
import { Segmented, Skeleton } from "@/components/ui/controls";
import { categoryLabel } from "@/data/mock";
import { cn } from "@/lib/cn";
import { daysAgo, formatBRL } from "@/lib/format";
import { useBank } from "@/store/bank-store";
import type { Category, Transaction } from "@/types/bank";

const periods = [
  { value: "7", label: "7 dias" },
  { value: "30", label: "30 dias" },
  { value: "90", label: "90 dias" },
  { value: "all", label: "Tudo" },
] as const;

const directions = [
  { value: "all", label: "Todas" },
  { value: "entrada", label: "Entradas" },
  { value: "saida", label: "Saídas" },
] as const;

type Period = (typeof periods)[number]["value"];
type DirFilter = (typeof directions)[number]["value"];

export default function StatementPage() {
  const { data, balanceVisible } = useBank();
  const [query, setQuery] = useState("");
  const [period, setPeriod] = useState<Period>("30");
  const [dir, setDir] = useState<DirFilter>("all");
  const [category, setCategory] = useState<Category | "all">("all");
  const [selected, setSelected] = useState<Transaction | null>(null);
  const q = useDeferredValue(query.trim().toLowerCase());

  const categories = useMemo(() => [...new Set(data?.transactions.map((t) => t.category))], [data]);

  const filtered = useMemo(() => {
    if (!data) return [];
    const since = period === "all" ? 0 : daysAgo(Number(period));
    return data.transactions.filter(
      (t) =>
        +new Date(t.date) >= since &&
        (dir === "all" || t.direction === dir) &&
        (category === "all" || t.category === category) &&
        (!q || `${t.title} ${t.counterparty ?? ""} ${categoryLabel[t.category]}`.toLowerCase().includes(q)),
    );
  }, [data, period, dir, category, q]);

  const totals = filtered.reduce(
    (acc, t) => {
      acc[t.direction === "entrada" ? "in" : "out"] += t.amount;
      return acc;
    },
    { in: 0, out: 0 },
  );

  const hasFilters = query || period !== "30" || dir !== "all" || category !== "all";
  const clear = () => {
    setQuery("");
    setPeriod("30");
    setDir("all");
    setCategory("all");
  };

  return (
    <>
      <PageHeader title="Extrato" subtitle="Todas as suas movimentações" back="/inicio" />

      {!data ? (
        <div className="flex flex-col gap-3">
          <Skeleton className="h-12 rounded-2xl" />
          {Array.from({ length: 6 }, (_, i) => (
            <Skeleton key={i} className="h-16 rounded-2xl" />
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 gap-6 lg:grid-cols-[300px_minmax(0,1fr)] lg:items-start">
          {/* Filtros */}
          <aside className="flex flex-col gap-4 lg:sticky lg:top-8" aria-label="Filtros">
            <label className="flex h-12 items-center gap-2 rounded-2xl border border-line bg-surface px-4 focus-within:border-accent focus-within:shadow-[0_0_0_4px_var(--accent-soft)]">
              <Search className="size-[18px] shrink-0 text-faint" aria-hidden />
              <span className="sr-only">Pesquisar transações</span>
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Pesquisar por nome ou categoria"
                className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint [&::-webkit-search-cancel-button]:hidden"
              />
              {query && (
                <button type="button" onClick={() => setQuery("")} className="press grid size-7 place-items-center rounded-full text-muted hover:text-ink" aria-label="Limpar pesquisa">
                  <X className="size-4" />
                </button>
              )}
            </label>

            <Segmented label="Período" options={periods} value={period} onChange={setPeriod} />
            <Segmented label="Tipo" options={directions} value={dir} onChange={setDir} />

            <div>
              <p className="mb-2 text-[13px] font-medium text-muted" id="cat-label">
                Categoria
              </p>
              <div className="scrollbar-none -mx-4 flex gap-2 overflow-x-auto px-4 lg:mx-0 lg:flex-wrap lg:px-0" role="group" aria-labelledby="cat-label">
                {(["all", ...categories] as const).map((c) => (
                  <button
                    key={c}
                    type="button"
                    aria-pressed={category === c}
                    onClick={() => setCategory(c)}
                    className={cn(
                      "press h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-semibold",
                      category === c ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface text-muted hover:text-ink",
                    )}
                  >
                    {c === "all" ? "Todas" : categoryLabel[c]}
                  </button>
                ))}
              </div>
            </div>

            <dl className="grid grid-cols-2 gap-3">
              <div className="surface rounded-2xl p-4">
                <dt className="text-[12px] text-muted">Entradas</dt>
                <dd className="tnum mt-1 font-display font-semibold text-positive">{balanceVisible ? formatBRL(totals.in) : "R$ •••"}</dd>
              </div>
              <div className="surface rounded-2xl p-4">
                <dt className="text-[12px] text-muted">Saídas</dt>
                <dd className="tnum mt-1 font-display font-semibold text-ink">{balanceVisible ? formatBRL(totals.out) : "R$ •••"}</dd>
              </div>
            </dl>
          </aside>

          <section className="surface min-h-[320px] rounded-[28px] p-3 md:p-4" aria-label="Movimentações">
            <p className="px-2 pt-2 pb-3 text-[13px] text-muted md:px-3" aria-live="polite">
              {filtered.length} {filtered.length === 1 ? "movimentação" : "movimentações"}
            </p>
            {filtered.length ? (
              <TransactionList key={`${period}-${dir}-${category}`} items={filtered} onSelect={setSelected} />
            ) : (
              <div className="flex flex-col items-center px-6 py-16 text-center">
                <span className="grid size-14 place-items-center rounded-full bg-surface-2 text-muted">
                  <SearchX className="size-6" aria-hidden />
                </span>
                <p className="mt-4 font-display font-semibold text-ink">Nada encontrado</p>
                <p className="mt-1 max-w-xs text-sm text-muted">Nenhuma movimentação corresponde aos filtros escolhidos.</p>
                {hasFilters && (
                  <Button variant="secondary" size="sm" className="mt-5" onClick={clear}>
                    Limpar filtros
                  </Button>
                )}
              </div>
            )}
          </section>
        </div>
      )}

      <TransactionDetail tx={selected} onClose={() => setSelected(null)} />
    </>
  );
}
