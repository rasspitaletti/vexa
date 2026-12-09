"use client";

import { ArrowDownLeft, ArrowUpRight, Barcode, Lock, LockOpen } from "lucide-react";
import Link from "next/link";
import { useState } from "react";
import { cn } from "@/lib/cn";
import { setCardLock } from "@/services/bank";
import { useBank } from "@/store/bank-store";
import { useToast } from "@/store/toast-store";

const circle = "press grid size-[60px] place-items-center rounded-full border transition-colors md:size-14";

export function QuickActions() {
  const { data, updateCard } = useBank();
  const toast = useToast();
  const [busy, setBusy] = useState(false);
  const card = data?.cards[0];

  const toggleLock = async () => {
    if (!card) return;
    setBusy(true);
    const next = !card.locked;
    await setCardLock(card.id, next);
    updateCard(card.id, { locked: next });
    setBusy(false);
    toast({
      title: next ? "Cartão bloqueado" : "Cartão desbloqueado",
      description: `${card.label} •••• ${card.last4} · bloqueio simulado`,
      tone: next ? "info" : "success",
    });
  };

  const actions = [
    { href: "/pix", label: "Enviar Pix", icon: ArrowUpRight, primary: true },
    { href: "/pix?modo=receber", label: "Receber", icon: ArrowDownLeft },
    { href: "/pagamentos", label: "Pagar", icon: Barcode },
  ];
  const LockIcon = card?.locked ? LockOpen : Lock;

  return (
    <ul className="grid grid-cols-4 gap-2" aria-label="Ações rápidas">
      {actions.map(({ href, label, icon: Icon, primary }) => (
        <li key={label}>
          <Link href={href} className="group flex flex-col items-center gap-2 text-center">
            <span
              className={cn(
                circle,
                primary
                  ? "border-transparent bg-primary text-primary-ink group-hover:bg-primary-hover"
                  : "border-line bg-surface-2 text-ink group-hover:border-line-strong",
              )}
            >
              <Icon className="size-[22px]" aria-hidden />
            </span>
            <span className="text-[13px] font-semibold text-ink">{label}</span>
          </Link>
        </li>
      ))}
      <li>
        <button type="button" onClick={toggleLock} disabled={busy || !card} className="group flex w-full flex-col items-center gap-2 text-center disabled:opacity-60">
          <span className={cn(circle, card?.locked ? "border-warning/40 bg-warning/15 text-warning" : "border-line bg-surface-2 text-ink group-hover:border-line-strong")}>
            <LockIcon className="size-[22px]" aria-hidden />
          </span>
          <span className="text-[13px] font-semibold text-ink">{card?.locked ? "Desbloquear" : "Bloquear"}</span>
        </button>
      </li>
    </ul>
  );
}
