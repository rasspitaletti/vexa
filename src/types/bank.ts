/**
 * Contratos do domínio VEXA.
 * Espelham os schemas previstos para o backend FastAPI (Pydantic).
 * Valores monetários sempre em centavos (inteiros) para evitar erros de ponto flutuante.
 */

export type Cents = number;

export type Category =
  | "alimentacao"
  | "mercado"
  | "transporte"
  | "moradia"
  | "contas"
  | "lazer"
  | "saude"
  | "compras"
  | "assinaturas"
  | "educacao"
  | "salario"
  | "transferencia"
  | "investimentos";

export type Direction = "entrada" | "saida";
export type Method = "pix" | "cartao" | "boleto" | "ted" | "salario" | "fatura";

export interface Transaction {
  id: string;
  title: string;
  description?: string;
  category: Category;
  direction: Direction;
  amount: Cents;
  date: string; // ISO 8601
  method: Method;
  counterparty?: string;
  authCode: string;
  simulated?: boolean; // criada durante a demonstração
}

export interface User {
  id: string;
  name: string;
  firstName: string;
  initials: string;
  email: string;
  phone: string;
  cpfMasked: string;
  memberSince: string;
}

export interface Account {
  id: string;
  agency: string;
  number: string;
  balance: Cents;
  pixKeys: PixKey[];
}

export type PixKeyType = "cpf" | "email" | "telefone" | "aleatoria";

export interface PixKey {
  type: PixKeyType;
  value: string;
}

export type CardVariant = "obsidian" | "graphite" | "silver";

export interface CardSettings {
  online: boolean;
  contactless: boolean;
  international: boolean;
}

export interface Card {
  id: string;
  label: string;
  kind: "Crédito" | "Débito";
  format: "Físico" | "Virtual";
  variant: CardVariant;
  last4: string;
  holder: string;
  expiry: string;
  limit: Cents;
  used: Cents;
  invoice: { amount: Cents; dueDate: string; closingDate: string };
  locked: boolean;
  settings: CardSettings;
}

/** Dados completos e fictícios, obtidos sob demanda (nunca guardados no estado). */
export interface CardSecrets {
  number: string;
  cvv: string;
}

export interface Contact {
  id: string;
  name: string;
  bank: string;
  pixKey: string;
  agency: string;
  account: string;
}

export interface Preferences {
  theme: "dark" | "light";
  notifications: {
    push: boolean;
    email: boolean;
    pixReceived: boolean;
    cardPurchases: boolean;
  };
  privacy: {
    discreetMode: boolean;
    analytics: boolean;
  };
}

export interface AppNotification {
  id: string;
  title: string;
  body: string;
  date: string;
  read: boolean;
}

/** Payloads de operações — corpo previsto para POST /transferencias. */
export interface PixPayload {
  key: string;
  keyType: PixKeyType;
  recipientName: string;
  amount: Cents;
  description?: string;
}

export interface TransferPayload {
  name: string;
  bank: string;
  agency: string;
  account: string;
  amount: Cents;
  description?: string;
}

export interface BoletoPayload {
  line: string;
  beneficiary: string;
  amount: Cents;
  dueDate: string;
}

export interface ReceiptLine {
  label: string;
  value: string;
}

export interface Receipt {
  title: string;
  amount: Cents;
  direction: Direction;
  date: string;
  authCode: string;
  lines: ReceiptLine[];
}

export interface OperationResult {
  transaction: Transaction;
  receipt: Receipt;
}
