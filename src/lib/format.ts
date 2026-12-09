import type { Cents } from "@/types/bank";

const brl = new Intl.NumberFormat("pt-BR", { style: "currency", currency: "BRL" });
const longDate = new Intl.DateTimeFormat("pt-BR", { day: "numeric", month: "long" });
const shortDate = new Intl.DateTimeFormat("pt-BR", { day: "2-digit", month: "2-digit", year: "numeric" });
const time = new Intl.DateTimeFormat("pt-BR", { hour: "2-digit", minute: "2-digit" });
const monthShort = new Intl.DateTimeFormat("pt-BR", { month: "short" });

export const formatBRL = (cents: Cents) => brl.format(cents / 100);

/** Divide em "R$ 24.806" e ",17" para o saldo com centavos menores. */
export function splitBRL(cents: Cents) {
  const full = formatBRL(cents);
  const i = full.lastIndexOf(",");
  return { main: full.slice(0, i), decimals: full.slice(i) };
}

export const formatDate = (iso: string) => shortDate.format(new Date(iso));
export const formatTime = (iso: string) => time.format(new Date(iso));
export const formatDateTime = (iso: string) => `${formatDate(iso)} às ${formatTime(iso)}`;
export const formatMonth = (d: Date) => monthShort.format(d).replace(".", "");

const startOfDay = (d: Date) => new Date(d.getFullYear(), d.getMonth(), d.getDate()).getTime();

/** "Hoje", "Ontem" ou "12 de novembro". */
export function formatDayLabel(iso: string, now = new Date()) {
  const diff = Math.round((startOfDay(now) - startOfDay(new Date(iso))) / 86_400_000);
  if (diff === 0) return "Hoje";
  if (diff === 1) return "Ontem";
  return longDate.format(new Date(iso));
}

export function greeting(now = new Date()) {
  const h = now.getHours();
  if (h < 5) return "Boa noite";
  if (h < 12) return "Bom dia";
  if (h < 18) return "Boa tarde";
  return "Boa noite";
}

/** "123456" → 1234,56 em centavos, para campos de valor. */
export const digitsToCents = (raw: string) => Number(raw.replace(/\D/g, "").slice(0, 11) || "0");

export const authCode = () =>
  Array.from({ length: 4 }, () => Math.random().toString(36).slice(2, 6).toUpperCase()).join("-");

/** Timestamp de `n` dias atrás, para filtros de período. */
export const daysAgo = (n: number) => Date.now() - n * 86_400_000;
