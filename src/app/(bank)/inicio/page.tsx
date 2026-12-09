"use client";

import { motion, useReducedMotion } from "motion/react";
import { ArrowDownLeft, ArrowUpRight, ChevronRight, Eye, EyeOff, TrendingDown, TrendingUp } from "lucide-react";
import Link from "next/link";
import { useMemo, useState, type ReactNode } from "react";
import { CardStack } from "@/components/card/card-stack";
import { BalanceTrend, CashflowBars, CategoryBars } from "@/components/dashboard/charts";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { DemoBadge } from "@/components/brand/logo";
import { NotificationsButton } from "@/components/layout/notifications";
import { TransactionDetail } from "@/components/transactions/transaction-detail";
import { TransactionList } from "@/components/transactions/transaction-list";
import { AnimatedBalance } from "@/components/ui/money";
import { Skeleton } from "@/components/ui/controls";
import { cn } from "@/lib/cn";
import { formatBRL, greeting } from "@/lib/format";
import { balanceSeries, categoryBreakdown, monthTotals, monthlyFlow } from "@/lib/insights";
import { useBank } from "@/store/bank-store";
import type { Transaction } from "@/types/bank";

function Panel({ title, action, children, className, delay = 0 }: { title?: string; action?: ReactNode; children: ReactNode; className?: string; delay?: number }) {
  const reduce = useReducedMotion();
  return (
    <motion.section
      initial={reduce ? false : { opacity: 0, y: 10 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.23, 1, 0.32, 1], delay }}
      className={cn("surface rounded-[28px] p-5 md:p-6", className)}
    >
      {title && (
        <div className="mb-4 flex items-center justify-between gap-3">
          <h2 className="font-display text-[17px] font-semibold text-ink">{title}</h2>
          {action}
        </div>
      )}
      {children}
    </motion.section>
  );
}

function DashboardSkeleton() {
  return (
    <div className="grid gap-5 pt-6 lg:grid-cols-12" aria-busy="true" aria-label="Carregando sua conta">
      <Skeleton className="h-64 rounded-[28px] lg:col-span-7" />
      <Skeleton className="h-64 rounded-[28px] lg:col-span-5" />
      <Skeleton className="h-56 rounded-[28px] lg:col-span-7" />
      <Skeleton className="h-56 rounded-[28px] lg:col-span-5" />
    </div>
  );
}

export default function DashboardPage() {
  const { data, user, balanceVisible, toggleBalance } = useBank();
  const [selected, setSelected] = useState<Transaction | null>(null);

  const derived = useMemo(() => {
    if (!data) return null;
    const now = new Date();
    return {
      greeting: greeting(now),
      month: monthTotals(data.transactions, now),
      series: balanceSeries(data.transactions, data.balance, 30, now),
      flow: monthlyFlow(data.transactions, 6, now),
      categories: categoryBreakdown(data.transactions, now),
    };
  }, [data]);

  if (!data || !user || !derived) return <DashboardSkeleton />;
  const hidden = !balanceVisible;
  const { month } = derived;

  return (
    <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:pt-8">
      {/* Saldo: no celular abre a tela sem moldura, como nos apps nativos; no desktop vira painel */}
      <section className="pt-[max(1rem,env(safe-area-inset-top))] md:surface md:mt-6 md:rounded-[28px] md:px-8 md:pt-7 md:pb-7 lg:col-span-7 lg:mt-0">
        <div>
          <div className="flex items-center justify-between gap-3">
            <Link href="/perfil" className="flex min-w-0 items-center gap-3">
              <span className="grid size-11 shrink-0 place-items-center rounded-full bg-surface-3 text-sm font-bold text-ink">{user.initials}</span>
              <span className="min-w-0">
                <span className="block text-[13px] text-muted">{derived.greeting},</span>
                <span className="block truncate font-display text-[17px] font-semibold text-ink">{user.firstName}</span>
              </span>
            </Link>
            <div className="flex items-center gap-2">
              <DemoBadge />
              <NotificationsButton className="md:hidden" />
            </div>
          </div>

          <div className="mt-8 flex items-center gap-2 text-sm text-muted">
            Saldo disponível
            <button
              type="button"
              onClick={toggleBalance}
              className="press grid size-8 place-items-center rounded-full hover:bg-surface-2 hover:text-ink"
              aria-label={hidden ? "Mostrar saldo" : "Ocultar saldo"}
              aria-pressed={hidden}
            >
              {hidden ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
            </button>
          </div>
          <AnimatedBalance value={data.balance} hidden={hidden} className="mt-1 block text-[40px] leading-none text-ink sm:text-[46px]" />
          <p className="mt-3 flex items-center gap-1.5 text-sm text-muted">
            {month.net >= 0 ? <TrendingUp className="size-4 text-positive" aria-hidden /> : <TrendingDown className="size-4 text-negative" aria-hidden />}
            <span className={cn("tnum font-semibold", month.net >= 0 ? "text-positive" : "text-negative")}>
              {hidden ? "R$ •••" : `${month.net >= 0 ? "+" : "−"}${formatBRL(Math.abs(month.net))}`}
            </span>
            neste mês
          </p>

          <div className="mt-7 hidden grid-cols-2 gap-3 md:grid">
            <FlowStat label="Entradas" value={month.income} hidden={hidden} icon={<ArrowDownLeft className="size-4" />} />
            <FlowStat label="Saídas" value={month.expense} hidden={hidden} icon={<ArrowUpRight className="size-4" />} />
          </div>
        </div>
      </section>

      <div className="flex flex-col gap-6 lg:col-span-5 lg:row-span-2">
        <Panel title="Meus cartões" action={<Link href="/cartoes" className="text-[13px] font-semibold text-muted hover:text-ink">Gerenciar</Link>} className="max-md:border-0 max-md:bg-transparent max-md:p-0 max-md:shadow-none" delay={0.05}>
          <div className="mx-auto max-w-[420px]">
            <CardStack cards={data.cards} />
          </div>
        </Panel>
        <div className="md:hidden">
          <QuickActions />
        </div>
      </div>

      <Panel className="hidden md:block lg:col-span-7" delay={0.1}>
        <QuickActions />
      </Panel>

      {/* Resumo mobile */}
      <div className="grid grid-cols-2 gap-3 md:hidden">
        <MiniStat label="Entradas do mês" value={month.income} hidden={hidden} positive />
        <MiniStat label="Saídas do mês" value={month.expense} hidden={hidden} />
      </div>

      <Panel
        title="Atividade recente"
        action={
          <Link href="/extrato" className="flex items-center text-[13px] font-semibold text-muted hover:text-ink">
            Ver tudo <ChevronRight className="size-4" aria-hidden />
          </Link>
        }
        className="lg:col-span-5 lg:col-start-8 lg:row-span-3"
        delay={0.15}
      >
        <div className="-mx-2 md:-mx-3">
          <TransactionList items={data.transactions.slice(0, 9)} onSelect={setSelected} />
        </div>
      </Panel>

      <Panel title="Evolução do saldo" className="lg:col-span-7 lg:col-start-1 lg:row-start-3" delay={0.2}>
        <BalanceTrend points={derived.series} hidden={hidden} />
      </Panel>

      <Panel title="Entradas e saídas" className="lg:col-span-7 lg:col-start-1" delay={0.25}>
        <CashflowBars data={derived.flow} hidden={hidden} />
      </Panel>

      <Panel title="Gastos por categoria" action={<span className="text-[13px] text-muted">Este mês</span>} className="lg:col-span-7 lg:col-start-1" delay={0.3}>
        <CategoryBars items={derived.categories.items} hidden={hidden} />
      </Panel>

      <TransactionDetail tx={selected} onClose={() => setSelected(null)} />
    </div>
  );
}

function FlowStat({ label, value, hidden, icon }: { label: string; value: number; hidden: boolean; icon: ReactNode }) {
  return (
    <div className="rounded-2xl bg-surface-2 px-4 py-3">
      <p className="flex items-center gap-1.5 text-[13px] text-muted">
        {icon} {label}
      </p>
      <p className="tnum mt-1 font-display text-lg font-semibold text-ink">{hidden ? "R$ •••" : formatBRL(value)}</p>
    </div>
  );
}

function MiniStat({ label, value, hidden, positive }: { label: string; value: number; hidden: boolean; positive?: boolean }) {
  return (
    <div className="surface rounded-[22px] p-4">
      <p className="flex items-center gap-1.5 text-[12px] text-muted">
        {positive ? <ArrowDownLeft className="size-3.5" aria-hidden /> : <ArrowUpRight className="size-3.5" aria-hidden />}
        {label}
      </p>
      <p className={cn("tnum mt-1 font-display text-[17px] font-semibold", positive ? "text-positive" : "text-ink")}>{hidden ? "R$ •••" : formatBRL(value)}</p>
    </div>
  );
}
