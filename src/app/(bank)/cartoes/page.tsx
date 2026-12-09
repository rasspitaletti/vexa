"use client";

import { motion } from "motion/react";
import { CalendarClock, ChevronLeft, ChevronRight, Eye, EyeOff, Lock, LockOpen, Repeat2 } from "lucide-react";
import { useSearchParams } from "next/navigation";
import { Suspense, useEffect, useRef, useState } from "react";
import { BankCard } from "@/components/card/bank-card";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState, Processing, ReviewPanel, StepTransition, type FlowStep } from "@/components/operations/flow";
import { ReceiptView } from "@/components/operations/receipt-view";
import { Button } from "@/components/ui/button";
import { Skeleton, Switch } from "@/components/ui/controls";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { formatBRL, formatDate } from "@/lib/format";
import { payInvoice, revealCardSecrets, setCardLock } from "@/services/bank";
import { ApiError } from "@/services/http";
import { useBank } from "@/store/bank-store";
import { useToast } from "@/store/toast-store";
import type { Card, CardSecrets, Receipt } from "@/types/bank";

export default function CardsPage() {
  return (
    <>
      <PageHeader title="Cartões" subtitle="Controle, limite e fatura" back="/inicio" />
      <Suspense fallback={<Skeleton className="h-96 rounded-[28px]" />}>
        <CardsContent />
      </Suspense>
    </>
  );
}

function CardsContent() {
  const params = useSearchParams();
  const { data, updateCard, updateCardSettings, balanceVisible } = useBank();
  const toast = useToast();
  const [selectedId, setSelectedId] = useState(params.get("cartao"));
  const [flipped, setFlipped] = useState(false);
  const [locking, setLocking] = useState(false);
  const [invoiceOpen, setInvoiceOpen] = useState(false);
  const [secrets, setSecrets] = useState<CardSecrets | null>(null);
  const [revealing, setRevealing] = useState(false);
  const dragged = useRef(false);

  // Dados revelados somem sozinhos após 20 s, como nos apps bancários.
  useEffect(() => {
    if (!secrets) return;
    const t = setTimeout(() => setSecrets(null), 20_000);
    return () => clearTimeout(t);
  }, [secrets]);

  if (!data) {
    return (
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-2">
        <Skeleton className="aspect-[1.586] rounded-[28px]" />
        <Skeleton className="h-72 rounded-[28px]" />
      </div>
    );
  }

  const card = data.cards.find((c) => c.id === selectedId) ?? data.cards[0];
  const index = data.cards.indexOf(card);
  const available = card.limit - card.used;

  const select = (i: number) => {
    const next = data.cards[(i + data.cards.length) % data.cards.length];
    setSelectedId(next.id);
    setFlipped(false);
    setSecrets(null);
  };

  const toggleSecrets = async () => {
    if (secrets) return setSecrets(null);
    setRevealing(true);
    try {
      setSecrets(await revealCardSecrets(card.id));
    } catch (e) {
      toast({ title: e instanceof ApiError ? e.message : "Não foi possível mostrar os dados.", tone: "error" });
    } finally {
      setRevealing(false);
    }
  };
  const hidden = !balanceVisible;

  const toggleLock = async () => {
    setLocking(true);
    const next = !card.locked;
    await setCardLock(card.id, next);
    updateCard(card.id, { locked: next });
    setLocking(false);
    toast({ title: next ? "Cartão bloqueado" : "Cartão desbloqueado", description: "Bloqueio visual da demonstração.", tone: next ? "info" : "success" });
  };

  return (
    <div className="grid grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.05fr)_minmax(0,1fr)] lg:gap-8">
      <div>
        <div role="tablist" aria-label="Seus cartões" className="scrollbar-none -mx-4 mb-6 flex gap-2 overflow-x-auto px-4 sm:mx-0 sm:flex-wrap sm:px-0">
          {data.cards.map((c, i) => (
            <button
              key={c.id}
              type="button"
              role="tab"
              aria-selected={c.id === card.id}
              onClick={() => select(i)}
              className={cn(
                "press flex shrink-0 items-center gap-2.5 rounded-2xl border py-2 pr-4 pl-2 text-sm font-semibold",
                c.id === card.id ? "border-line-strong bg-surface-2 text-ink" : "border-line bg-surface text-muted hover:text-ink",
              )}
            >
              <span className="w-10">
                <BankCard card={c} interactive={false} />
              </span>
              {c.label}
              <span className="tnum font-normal text-faint">•• {c.last4}</span>
            </button>
          ))}
        </div>

        <div className="relative mx-auto max-w-[480px]">
          {/* Arraste para os lados no toque; setas no desktop */}
          <motion.div
            key={card.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.32, ease: [0.23, 1, 0.32, 1] }}
            drag="x"
            dragSnapToOrigin
            dragElastic={0.18}
            onDragStart={() => (dragged.current = true)}
            onDragEnd={(_, info) => {
              if (info.offset.x < -60 || info.velocity.x < -400) select(index + 1);
              else if (info.offset.x > 60 || info.velocity.x > 400) select(index - 1);
              setTimeout(() => (dragged.current = false), 0);
            }}
            className="touch-pan-y"
          >
            <button
              type="button"
              onClick={() => !dragged.current && setFlipped((f) => !f)}
              className="block w-full rounded-[5cqw] text-left"
              aria-label={flipped ? "Mostrar frente do cartão" : "Mostrar verso do cartão"}
            >
              <BankCard card={card} flipped={flipped} secrets={secrets} />
            </button>
          </motion.div>
          <button type="button" onClick={() => select(index - 1)} aria-label="Cartão anterior" className="press absolute top-1/2 -left-14 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink xl:grid">
            <ChevronLeft className="size-5" />
          </button>
          <button type="button" onClick={() => select(index + 1)} aria-label="Próximo cartão" className="press absolute top-1/2 -right-14 hidden size-10 -translate-y-1/2 place-items-center rounded-full border border-line bg-surface text-muted hover:text-ink xl:grid">
            <ChevronRight className="size-5" />
          </button>
        </div>

        <div className="mt-4 flex justify-center gap-1.5" aria-hidden>
          {data.cards.map((c) => (
            <span key={c.id} className={cn("h-1.5 rounded-full transition-[width,background-color] duration-300", c.id === card.id ? "w-5 bg-ink" : "w-1.5 bg-surface-3")} />
          ))}
        </div>

        <div className="mx-auto mt-5 grid max-w-[480px] grid-cols-3 gap-2.5">
          <Button variant="secondary" onClick={() => setFlipped((f) => !f)} className="px-2">
            <Repeat2 className="size-4" aria-hidden /> {flipped ? "Frente" : "Verso"}
          </Button>
          <Button variant="secondary" onClick={toggleSecrets} loading={revealing} aria-pressed={!!secrets} className="px-2">
            {!revealing && (secrets ? <EyeOff className="size-4" aria-hidden /> : <Eye className="size-4" aria-hidden />)}
            {secrets ? "Ocultar" : "Dados"}
          </Button>
          <Button variant={card.locked ? "primary" : "danger"} onClick={toggleLock} loading={locking} className="px-2">
            {!locking && (card.locked ? <LockOpen className="size-4" aria-hidden /> : <Lock className="size-4" aria-hidden />)}
            {card.locked ? "Liberar" : "Bloquear"}
          </Button>
        </div>
        <p className="mx-auto mt-3 max-w-[480px] text-center text-[12px] text-faint" aria-live="polite">
          {secrets ? "Dados fictícios visíveis por 20 segundos." : "Toque no cartão para virar. Arraste para trocar."}
        </p>
      </div>

      <div className="flex flex-col gap-5">
        <section className="surface rounded-[28px] p-6">
          <div className="flex items-baseline justify-between gap-3">
            <h2 className="font-display text-[17px] font-semibold text-ink">Limite disponível</h2>
            <span className="text-[13px] text-muted">{card.kind}</span>
          </div>
          <p className="tnum mt-3 font-display text-[32px] font-semibold tracking-tight text-ink">{hidden ? "R$ •••" : formatBRL(available)}</p>
          <div className="mt-4 h-2 overflow-hidden rounded-full bg-surface-2" role="progressbar" aria-valuemin={0} aria-valuemax={card.limit} aria-valuenow={card.used} aria-label="Limite utilizado">
            <motion.div
              className="h-full origin-left rounded-full bg-accent"
              initial={false}
              animate={{ scaleX: card.used / card.limit }}
              transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1] }}
            />
          </div>
          <div className="mt-3 flex justify-between text-[13px] text-muted">
            <span>Usado {hidden ? "R$ •••" : formatBRL(card.used)}</span>
            <span>Total {hidden ? "R$ •••" : formatBRL(card.limit)}</span>
          </div>
        </section>

        <section className="surface rounded-[28px] p-6">
          <div className="flex items-start justify-between gap-4">
            <div>
              <h2 className="font-display text-[17px] font-semibold text-ink">Fatura atual</h2>
              <p className="tnum mt-3 font-display text-[28px] font-semibold tracking-tight text-ink">{hidden ? "R$ •••" : formatBRL(card.invoice.amount)}</p>
            </div>
            <span className={cn("rounded-full px-3 py-1 text-[12px] font-semibold", card.invoice.amount ? "bg-accent-soft text-accent" : "bg-positive-soft text-positive")}>
              {card.invoice.amount ? "Aberta" : "Paga"}
            </span>
          </div>
          <dl className="mt-4 grid grid-cols-2 gap-3 text-sm">
            <div className="rounded-2xl bg-surface-2 p-3.5">
              <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                <CalendarClock className="size-3.5" aria-hidden /> Fecha em
              </dt>
              <dd className="mt-1 font-semibold text-ink">{formatDate(card.invoice.closingDate)}</dd>
            </div>
            <div className="rounded-2xl bg-surface-2 p-3.5">
              <dt className="flex items-center gap-1.5 text-[12px] text-muted">
                <CalendarClock className="size-3.5" aria-hidden /> Vence em
              </dt>
              <dd className="mt-1 font-semibold text-ink">{formatDate(card.invoice.dueDate)}</dd>
            </div>
          </dl>
          <Button className="mt-5 w-full" disabled={!card.invoice.amount} onClick={() => setInvoiceOpen(true)}>
            {card.invoice.amount ? "Pagar fatura com saldo" : "Nenhum valor em aberto"}
          </Button>
        </section>

        <section className="surface rounded-[28px] px-6 py-3">
          <h2 className="pt-3 font-display text-[17px] font-semibold text-ink">Configurações do cartão</h2>
          <div className="divide-y divide-line">
            <Switch label="Compras online" description="Sites e aplicativos" checked={card.settings.online} onChange={(v) => updateCardSettings(card.id, { online: v })} />
            <Switch label="Pagamento por aproximação" checked={card.settings.contactless} onChange={(v) => updateCardSettings(card.id, { contactless: v })} />
            <Switch label="Uso internacional" description="Compras em moeda estrangeira" checked={card.settings.international} onChange={(v) => updateCardSettings(card.id, { international: v })} />
          </div>
        </section>
      </div>

      <InvoiceFlow card={card} open={invoiceOpen} onClose={() => setInvoiceOpen(false)} />
    </div>
  );
}

function InvoiceFlow({ card, open, onClose }: { card: Card; open: boolean; onClose: () => void }) {
  const { data, addTransaction, updateCard } = useBank();
  const [step, setStep] = useState<FlowStep>("review");
  const [error, setError] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const close = () => {
    onClose();
    setTimeout(() => setStep("review"), 300);
  };

  const confirm = async () => {
    setStep("processing");
    try {
      const res = await payInvoice(card, data?.balance ?? 0);
      addTransaction(res.transaction);
      updateCard(card.id, { used: Math.max(card.used - card.invoice.amount, 0), invoice: { ...card.invoice, amount: 0 } });
      setReceipt(res.receipt);
      setStep("done");
    } catch (e) {
      setError(e instanceof ApiError ? e.message : "Erro inesperado na simulação.");
      setStep("error");
    }
  };

  return (
    <Modal open={open} onClose={close} title="Pagar fatura" description={step === "review" ? `Cartão ${card.label} •••• ${card.last4}` : undefined}>
      <StepTransition step={step}>
        {step === "review" && (
          <ReviewPanel
            amount={card.invoice.amount}
            lines={[
              { label: "Pagamento de", value: `Fatura ${card.label}` },
              { label: "Vencimento", value: formatDate(card.invoice.dueDate) },
              { label: "Saldo após", value: formatBRL((data?.balance ?? 0) - card.invoice.amount) },
            ]}
            onBack={close}
            onConfirm={confirm}
            confirmLabel="Pagar fatura"
            heading="Você vai pagar"
          />
        )}
        {step === "processing" && <Processing label="Pagando fatura" />}
        {step === "error" && <ErrorState message={error} onRetry={confirm} onBack={() => setStep("review")} />}
        {step === "done" && receipt && <ReceiptView receipt={receipt} onDone={close} />}
      </StepTransition>
    </Modal>
  );
}
