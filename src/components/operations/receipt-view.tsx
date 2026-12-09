"use client";

import { motion, useReducedMotion } from "motion/react";
import { Check, Copy } from "lucide-react";
import { Logo } from "@/components/brand/logo";
import { Button } from "@/components/ui/button";
import { formatBRL, formatDateTime } from "@/lib/format";
import { useToast } from "@/store/toast-store";
import type { Receipt } from "@/types/bank";

export function ReceiptView({ receipt, onDone, doneLabel = "Concluir" }: { receipt: Receipt; onDone?: () => void; doneLabel?: string }) {
  const toast = useToast();
  const reduce = useReducedMotion();

  const copy = async () => {
    const text = [
      `VEXA — ${receipt.title} (comprovante fictício)`,
      `Valor: ${formatBRL(receipt.amount)}`,
      ...receipt.lines.map((l) => `${l.label}: ${l.value}`),
      `Autenticação: ${receipt.authCode}`,
    ].join("\n");
    try {
      await navigator.clipboard.writeText(text);
      toast({ title: "Comprovante copiado", description: "O texto está na sua área de transferência." });
    } catch {
      toast({ title: "Não foi possível copiar", tone: "error" });
    }
  };

  return (
    <div>
      <div className="flex flex-col items-center pt-2 pb-6 text-center">
        <motion.span
          initial={reduce ? false : { scale: 0.6, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: "spring", duration: 0.5, bounce: 0.35 }}
          className="grid size-14 place-items-center rounded-full bg-positive-soft text-positive"
        >
          <Check className="size-7" strokeWidth={2.5} aria-hidden />
        </motion.span>
        <p className="mt-4 text-sm font-medium text-muted">{receipt.title}</p>
        <p className="tnum mt-1 font-display text-[32px] font-semibold tracking-tight text-ink">{formatBRL(receipt.amount)}</p>
        <p className="mt-1 text-[13px] text-faint">{formatDateTime(receipt.date)}</p>
      </div>

      <div className="relative rounded-3xl border border-line bg-surface-2 p-5">
        <div className="mb-4 flex items-center justify-between">
          <Logo className="[&_span:last-child]:text-[15px]" />
          <span className="text-[11px] font-semibold tracking-wide text-warning uppercase">Comprovante fictício</span>
        </div>
        <dl className="divide-y divide-line">
          {receipt.lines.map((l) => (
            <div key={l.label} className="flex justify-between gap-6 py-2.5 text-sm">
              <dt className="shrink-0 text-muted">{l.label}</dt>
              <dd className="min-w-0 text-right font-medium break-words text-ink">{l.value}</dd>
            </div>
          ))}
          <div className="flex justify-between gap-6 py-2.5 text-sm">
            <dt className="text-muted">Autenticação</dt>
            <dd className="tnum font-mono text-[13px] text-ink">{receipt.authCode}</dd>
          </div>
        </dl>
        <p className="mt-3 text-[12px] leading-relaxed text-faint">
          Operação simulada em ambiente de demonstração. Nenhum valor real foi movimentado.
        </p>
      </div>

      <div className="mt-5 grid grid-cols-2 gap-3">
        <Button variant="secondary" onClick={copy}>
          <Copy className="size-4" aria-hidden /> Copiar
        </Button>
        <Button onClick={onDone}>{doneLabel}</Button>
      </div>
    </div>
  );
}
