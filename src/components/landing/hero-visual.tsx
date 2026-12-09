"use client";

import { motion, useReducedMotion } from "motion/react";
import type { ReactNode } from "react";
import { BankCard } from "@/components/card/bank-card";
import type { Card } from "@/types/bank";

const showcase = (variant: Card["variant"], label: string, last4: string): Card => ({
  id: `show-${variant}`,
  label,
  kind: "Crédito",
  format: "Físico",
  variant,
  last4,
  holder: "SEU NOME AQUI",
  expiry: "09/31",
  limit: 0,
  used: 0,
  invoice: { amount: 0, dueDate: "", closingDate: "" },
  locked: false,
  settings: { online: true, contactless: true, international: true },
});

export function HeroCards() {
  const reduce = useReducedMotion();
  return (
    <div className="relative mx-auto w-full max-w-[460px] [perspective:1600px]">
      <div className="absolute inset-x-[6%] -bottom-[14%] h-[22%] rounded-[50%] bg-black/70 blur-2xl" aria-hidden />
      <motion.div
        className="absolute inset-x-[8%] top-[-14%]"
        initial={reduce ? false : { opacity: 0, y: 30, rotate: -10 }}
        animate={{ opacity: 0.9, y: 0, rotate: -7 }}
        transition={{ duration: 1, ease: [0.23, 1, 0.32, 1], delay: 0.35 }}
      >
        <BankCard card={showcase("silver", "Viagem", "7315")} interactive={false} />
      </motion.div>
      <motion.div
        initial={reduce ? false : { opacity: 0, y: 40, rotateX: 18 }}
        animate={{ opacity: 1, y: 0, rotateX: 0 }}
        transition={{ duration: 1.1, ease: [0.23, 1, 0.32, 1], delay: 0.2 }}
        className="relative"
      >
        <motion.div animate={reduce ? undefined : { y: [0, -8, 0] }} transition={{ duration: 6, repeat: Infinity, ease: "easeInOut" }}>
          <BankCard card={showcase("obsidian", "Essencial", "4821")} />
        </motion.div>
      </motion.div>
    </div>
  );
}

/** Entrada suave; `onMount` para conteúdo acima da dobra. */
export function Reveal({ children, delay = 0, className, onMount }: { children: ReactNode; delay?: number; className?: string; onMount?: boolean }) {
  const reduce = useReducedMotion();
  const target = { opacity: 1, y: 0 };
  return (
    <motion.div
      className={className}
      initial={reduce ? false : { opacity: 0, y: 16 }}
      animate={onMount ? target : undefined}
      whileInView={onMount ? undefined : target}
      viewport={{ once: true, margin: "-80px" }}
      transition={{ duration: 0.6, ease: [0.23, 1, 0.32, 1], delay }}
    >
      {children}
    </motion.div>
  );
}
