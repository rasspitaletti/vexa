"use client";

import Link from "next/link";
import { useState } from "react";
import type { Card } from "@/types/bank";
import { BankCard } from "./bank-card";

/** Carteira empilhada: os cartões de trás aparecem pela borda superior; toque para trazer à frente. */
export function CardStack({ cards }: { cards: Card[] }) {
  const [order, setOrder] = useState(() => cards.map((c) => c.id).reverse());
  // Sincroniza bloqueio/edições vindos do estado central mantendo a ordem local.
  const byId = new Map(cards.map((c) => [c.id, c]));
  const ordered = order.map((id) => byId.get(id)).filter((c): c is Card => !!c);
  const depthMax = ordered.length - 1;

  return (
    <div className="@container">
      <div className="relative" style={{ height: `calc(100cqw / 1.586 + ${depthMax * 9}cqw)` }}>
        {ordered.map((card, i) => {
          const depth = ordered.length - 1 - i; // último = frente
          const front = depth === 0;
          return (
            <div
              key={card.id}
              className="absolute inset-x-0 top-0 origin-top transition-transform duration-500 ease-[var(--ease-drawer)] motion-reduce:transition-none"
              style={{
                transform: `translateY(${(depthMax - depth) * 9}cqw) scale(${1 - depth * 0.05})`,
                zIndex: 10 - depth,
              }}
            >
              <BankCard card={card} interactive={front} />
              {front ? (
                <Link href={`/cartoes?cartao=${card.id}`} className="absolute inset-0 rounded-[5.5cqw]" aria-label={`Gerenciar cartão ${card.label}`} />
              ) : (
                <button
                  type="button"
                  onClick={() => setOrder((o) => [...o.filter((id) => id !== card.id), card.id])}
                  className="absolute inset-x-0 top-0 h-[9cqw] rounded-t-[5.5cqw]"
                  aria-label={`Trazer o cartão ${card.label} para a frente`}
                />
              )}
            </div>
          );
        })}
      </div>
    </div>
  );
}
