"use client";

import { animate, useReducedMotion } from "motion/react";
import { useEffect, useRef, useState } from "react";
import { cn } from "@/lib/cn";
import { formatBRL, splitBRL } from "@/lib/format";
import type { Cents, Direction } from "@/types/bank";

/** Saldo com centavos menores e transição numérica quando o valor muda. */
export function AnimatedBalance({ value, hidden, className }: { value: Cents; hidden?: boolean; className?: string }) {
  const reduce = useReducedMotion();
  const [shown, setShown] = useState(value);
  const from = useRef(value);

  useEffect(() => {
    if (reduce || from.current === value) {
      from.current = value;
      setShown(value);
      return;
    }
    const controls = animate(from.current, value, {
      duration: 0.9,
      ease: [0.23, 1, 0.32, 1],
      onUpdate: (v) => setShown(Math.round(v)),
    });
    from.current = value;
    return () => controls.stop();
  }, [value, reduce]);

  const { main, decimals } = splitBRL(shown);
  return (
    <span className={cn("tnum font-display font-semibold tracking-tight", className)} aria-label={hidden ? "Saldo oculto" : formatBRL(value)}>
      {hidden ? (
        <span aria-hidden className="tracking-[0.12em]">R$ ••••••</span>
      ) : (
        <span aria-hidden>
          {main}
          <span className="text-[0.5em] font-medium opacity-80">{decimals}</span>
        </span>
      )}
    </span>
  );
}

export function Amount({ value, direction, hidden, className }: { value: Cents; direction: Direction; hidden?: boolean; className?: string }) {
  return (
    <span className={cn("tnum font-semibold whitespace-nowrap", direction === "entrada" ? "text-positive" : "text-ink", className)}>
      {hidden ? "R$ •••" : `${direction === "entrada" ? "+" : "−"} ${formatBRL(value)}`}
    </span>
  );
}
