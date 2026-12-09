import type { PixKeyType } from "@/types/bank";

export const isEmail = (v: string) => /^[^\s@]+@[^\s@]+\.[^\s@]{2,}$/.test(v.trim());

/** Detecta o tipo de chave Pix digitada. Validação de apresentação — a definitiva é do backend. */
export function detectPixKey(raw: string): PixKeyType | null {
  const v = raw.trim();
  const digits = v.replace(/\D/g, "");
  if (isEmail(v)) return "email";
  if (/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(v)) return "aleatoria";
  if (/^\+?[\d\s().-]+$/.test(v)) {
    if (v.startsWith("+") || /^\(?\d{2}\)?\s?9/.test(v)) {
      if (digits.length === 11 || digits.length === 13) return "telefone";
    }
    if (digits.length === 11) return "cpf";
  }
  return null;
}

export const pixKeyLabel: Record<PixKeyType, string> = {
  cpf: "CPF",
  email: "E-mail",
  telefone: "Celular",
  aleatoria: "Chave aleatória",
};

/** Linha digitável de boleto bancário: 47 dígitos. Os 10 últimos são o valor em centavos. */
export function parseBoleto(raw: string) {
  const d = raw.replace(/\D/g, "");
  if (d.length !== 47) return null;
  const amount = Number(d.slice(-10));
  if (!amount) return null;
  return { digits: d, amount };
}

export function maskBoleto(raw: string) {
  const d = raw.replace(/\D/g, "").slice(0, 47);
  const parts = [d.slice(0, 5), d.slice(5, 10), d.slice(10, 15), d.slice(15, 21), d.slice(21, 26), d.slice(26, 32), d.slice(32, 33), d.slice(33)];
  const [a, b, c, e, f, g, h, i] = parts;
  let out = a;
  if (b) out += `.${b}`;
  if (c) out += ` ${c}`;
  if (e) out += `.${e}`;
  if (f) out += ` ${f}`;
  if (g) out += `.${g}`;
  if (h) out += ` ${h}`;
  if (i) out += ` ${i}`;
  return out;
}
