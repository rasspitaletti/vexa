"use client";

import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import { CircleAlert, ShieldCheck } from "lucide-react";
import type { ReactNode } from "react";
import { VexaRing } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { formatBRL } from "@/lib/format";
import type { Cents, ReceiptLine } from "@/types/bank";

export type FlowStep = "form" | "review" | "processing" | "done" | "error";

/** Troca de etapas com deslocamento lateral curto. */
export function StepTransition({ step, children }: { step: string; children: ReactNode }) {
  const reduce = useReducedMotion();
  return (
    <AnimatePresence mode="wait" initial={false}>
      <motion.div
        key={step}
        initial={reduce ? { opacity: 0 } : { opacity: 0, x: 16, filter: "blur(2px)" }}
        animate={{ opacity: 1, x: 0, filter: "blur(0px)" }}
        exit={reduce ? { opacity: 0 } : { opacity: 0, x: -12, filter: "blur(2px)", transition: { duration: 0.14 } }}
        transition={{ duration: 0.24, ease: [0.23, 1, 0.32, 1] }}
      >
        {children}
      </motion.div>
    </AnimatePresence>
  );
}

export function ReviewPanel({
  amount,
  lines,
  onBack,
  onConfirm,
  confirmLabel = "Confirmar",
  heading = "Você está enviando",
}: {
  heading?: string;
  amount: Cents;
  lines: ReceiptLine[];
  onBack: () => void;
  onConfirm: () => void;
  confirmLabel?: string;
}) {
  return (
    <div>
      <p className="text-sm text-muted">{heading}</p>
      <p className="tnum mt-1 font-display text-[34px] font-semibold tracking-tight text-ink">{formatBRL(amount)}</p>
      <dl className="mt-5 divide-y divide-line rounded-3xl border border-line bg-surface-2 px-5">
        {lines.map((l) => (
          <div key={l.label} className="flex justify-between gap-6 py-3 text-sm">
            <dt className="shrink-0 text-muted">{l.label}</dt>
            <dd className="min-w-0 text-right font-medium break-words text-ink">{l.value}</dd>
          </div>
        ))}
      </dl>
      <p className="mt-4 flex items-start gap-2 text-[13px] text-muted">
        <ShieldCheck className="mt-0.5 size-4 shrink-0 text-accent" aria-hidden />
        Simulação: nenhuma transferência real será feita.
      </p>
      <div className="mt-6 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onBack}>
          Voltar
        </Button>
        <Button onClick={onConfirm}>{confirmLabel}</Button>
      </div>
    </div>
  );
}

export function Processing({ label = "Processando operação" }: { label?: string }) {
  return (
    <div className="flex flex-col items-center py-10 text-center" role="status">
      <VexaRing size={110} />
      <p className="mt-4 font-display text-[17px] font-semibold text-ink">{label}</p>
      <p className="mt-1 text-sm text-muted">Isso leva só um instante.</p>
    </div>
  );
}

export function ErrorState({ message, onRetry, onBack }: { message: string; onRetry: () => void; onBack: () => void }) {
  return (
    <div className="flex flex-col items-center py-8 text-center" role="alert">
      <span className="grid size-14 place-items-center rounded-full bg-negative-soft text-negative">
        <CircleAlert className="size-7" aria-hidden />
      </span>
      <p className="mt-4 font-display text-[17px] font-semibold text-ink">Operação não concluída</p>
      <p className="mt-1 max-w-xs text-sm text-muted">{message}</p>
      <div className="mt-6 grid w-full grid-cols-2 gap-3">
        <Button variant="secondary" onClick={onBack}>
          Editar dados
        </Button>
        <Button onClick={onRetry}>Tentar de novo</Button>
      </div>
    </div>
  );
}
