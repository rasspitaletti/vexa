/**
 * Serviços do VEXA (mock). Cada função corresponde a um endpoint previsto do backend FastAPI.
 * As regras abaixo são apenas simulação de apresentação: limites, saldo e autorização
 * definitivos pertencem ao backend.
 */
import {
  INITIAL_BALANCE,
  PIX_DAILY_LIMIT,
  buildMockCards,
  buildMockNotifications,
  buildMockTransactions,
  mockAccount,
  mockCardSecrets,
  mockContacts,
  mockUser,
} from "@/data/mock";
import { authCode, formatBRL, formatDate, formatDateTime } from "@/lib/format";
import { isEmail, pixKeyLabel } from "@/lib/validation";
import type {
  AppNotification,
  BoletoPayload,
  Card,
  CardSecrets,
  Cents,
  OperationResult,
  PixKeyType,
  PixPayload,
  Transaction,
  TransferPayload,
  User,
} from "@/types/bank";
import { ApiError, ENDPOINTS, mockRequest } from "./http";

export interface Snapshot {
  user: User;
  balance: Cents;
  transactions: Transaction[];
  cards: Card[];
  notifications: AppNotification[];
}

/** POST /auth/login — autenticação simulada, sem segurança real. A senha nunca é armazenada. */
export function login(email: string, password: string) {
  return mockRequest(ENDPOINTS.login, () => {
    if (!isEmail(email)) throw new ApiError("Informe um e-mail válido.", "invalid_email");
    if (password.length < 6) throw new ApiError("E-mail ou senha incorretos.", "invalid_credentials");
    return { user: mockUser };
  }, 1100);
}

/** GET /usuarios/me + /contas/saldo + /transacoes + /cartoes agregados no carregamento inicial. */
export function fetchSnapshot(): Promise<Snapshot> {
  return mockRequest(ENDPOINTS.me, () => {
    const now = new Date();
    return {
      user: mockUser,
      balance: INITIAL_BALANCE,
      transactions: buildMockTransactions(now),
      cards: buildMockCards(now),
      notifications: buildMockNotifications(now),
    };
  }, 900);
}

export const account = mockAccount;

/** Consulta simulada de destinatário pela chave Pix (diretório fictício). */
export function lookupPixKey(key: string, type: PixKeyType) {
  return mockRequest(ENDPOINTS.transfers, () => {
    const clean = key.trim().toLowerCase();
    const contact = mockContacts.find((c) => c.pixKey.toLowerCase() === clean);
    if (clean.startsWith("naoexiste")) throw new ApiError("Nenhuma conta encontrada para esta chave.", "key_not_found");
    const names = ["Lívia Moreira Santos", "Gustavo Henrique Prado", "Beatriz Cardoso Alves", "Thiago Ramos Vieira"];
    const name = contact?.name ?? names[clean.length % names.length];
    return { name, bank: contact?.bank ?? "Banco Horizonte", keyType: type };
  }, 700);
}

const txBase = (t: Omit<Transaction, "id" | "authCode" | "date" | "simulated">): Transaction => ({
  ...t,
  id: `tx_sim_${Date.now().toString(36)}`,
  authCode: authCode(),
  date: new Date().toISOString(),
  simulated: true,
});

function ensureFunds(balance: Cents, amount: Cents) {
  if (amount <= 0) throw new ApiError("Informe um valor maior que zero.", "invalid_amount");
  if (amount > balance) throw new ApiError("Saldo insuficiente para esta operação.", "insufficient_funds");
}

/** POST /transferencias (tipo pix) */
export function sendPix(p: PixPayload, balance: Cents): Promise<OperationResult> {
  return mockRequest(ENDPOINTS.transfers, () => {
    ensureFunds(balance, p.amount);
    if (p.amount > PIX_DAILY_LIMIT)
      throw new ApiError(`O limite diário de Pix da demonstração é ${formatBRL(PIX_DAILY_LIMIT)}.`, "limit_exceeded");
    const transaction = txBase({
      title: "Pix enviado",
      description: p.description,
      category: "transferencia",
      direction: "saida",
      amount: p.amount,
      method: "pix",
      counterparty: p.recipientName,
    });
    return {
      transaction,
      receipt: {
        title: "Pix enviado",
        amount: p.amount,
        direction: "saida",
        date: transaction.date,
        authCode: transaction.authCode,
        lines: [
          { label: "Para", value: p.recipientName },
          { label: pixKeyLabel[p.keyType], value: p.key },
          ...(p.description ? [{ label: "Mensagem", value: p.description }] : []),
          { label: "De", value: `${mockUser.name} · VEXA` },
          { label: "Data", value: formatDateTime(transaction.date) },
        ],
      },
    };
  }, 1300);
}

/** Recebimento simulado — em produção chegaria via webhook/notificação do backend. */
export function simulateIncomingPix(amount: Cents): Promise<Transaction> {
  return mockRequest(ENDPOINTS.transactions, () => {
    const from = mockContacts[Math.floor(Math.random() * mockContacts.length)];
    return txBase({
      title: "Pix recebido",
      category: "transferencia",
      direction: "entrada",
      amount,
      method: "pix",
      counterparty: from.name,
    });
  }, 900);
}

/** POST /transferencias (tipo ted) */
export function sendTransfer(p: TransferPayload, balance: Cents): Promise<OperationResult> {
  return mockRequest(ENDPOINTS.transfers, () => {
    ensureFunds(balance, p.amount);
    const transaction = txBase({
      title: "Transferência enviada",
      description: p.description,
      category: "transferencia",
      direction: "saida",
      amount: p.amount,
      method: "ted",
      counterparty: p.name,
    });
    return {
      transaction,
      receipt: {
        title: "Transferência enviada",
        amount: p.amount,
        direction: "saida",
        date: transaction.date,
        authCode: transaction.authCode,
        lines: [
          { label: "Para", value: p.name },
          { label: "Instituição", value: `${p.bank} (fictícia)` },
          { label: "Agência e conta", value: `${p.agency} · ${p.account}` },
          ...(p.description ? [{ label: "Descrição", value: p.description }] : []),
          { label: "Data", value: formatDateTime(transaction.date) },
        ],
      },
    };
  }, 1300);
}

/** Consulta simulada de boleto pela linha digitável. */
export function lookupBoleto(line: string, amount: Cents) {
  return mockRequest(ENDPOINTS.transfers, () => {
    const due = new Date();
    due.setDate(due.getDate() + 6);
    const beneficiaries = ["Energia Paulista Demo S.A.", "Conecta Fibra Internet", "Condomínio Residencial Jardins", "Escola de Idiomas Ponte"];
    return { beneficiary: beneficiaries[Number(line.slice(5, 6)) % beneficiaries.length], amount, dueDate: due.toISOString() };
  }, 700);
}

/** POST /transferencias (tipo boleto) */
export function payBoleto(p: BoletoPayload, balance: Cents): Promise<OperationResult> {
  return mockRequest(ENDPOINTS.transfers, () => {
    ensureFunds(balance, p.amount);
    const transaction = txBase({
      title: p.beneficiary,
      description: "Pagamento de boleto",
      category: "contas",
      direction: "saida",
      amount: p.amount,
      method: "boleto",
      counterparty: p.beneficiary,
    });
    return {
      transaction,
      receipt: {
        title: "Boleto pago",
        amount: p.amount,
        direction: "saida",
        date: transaction.date,
        authCode: transaction.authCode,
        lines: [
          { label: "Beneficiário", value: p.beneficiary },
          { label: "Vencimento", value: formatDate(p.dueDate) },
          { label: "Código de barras", value: `${p.line.slice(0, 12)}…${p.line.slice(-6)}` },
          { label: "Data do pagamento", value: formatDateTime(transaction.date) },
        ],
      },
    };
  }, 1300);
}

/** POST /cartoes/{id}/fatura — pagamento simulado da fatura com saldo em conta. */
export function payInvoice(card: Card, balance: Cents): Promise<OperationResult> {
  return mockRequest(ENDPOINTS.cards, () => {
    ensureFunds(balance, card.invoice.amount);
    const transaction = txBase({
      title: `Fatura cartão ${card.label}`,
      category: "contas",
      direction: "saida",
      amount: card.invoice.amount,
      method: "fatura",
    });
    return {
      transaction,
      receipt: {
        title: "Fatura paga",
        amount: card.invoice.amount,
        direction: "saida",
        date: transaction.date,
        authCode: transaction.authCode,
        lines: [
          { label: "Cartão", value: `${card.label} •••• ${card.last4}` },
          { label: "Data", value: formatDateTime(transaction.date) },
        ],
      },
    };
  }, 1200);
}

/** PATCH /cartoes/{id} — bloqueio visual. */
export const setCardLock = (id: string, locked: boolean) => mockRequest(ENDPOINTS.cards, () => ({ id, locked }), 450);

/** GET /cartoes/{id}/dados — revelação temporária de dados fictícios. No backend real exigiria nova autenticação. */
export const revealCardSecrets = (id: string) =>
  mockRequest(ENDPOINTS.cards, (): CardSecrets => {
    const secrets = mockCardSecrets[id];
    if (!secrets) throw new ApiError("Dados do cartão indisponíveis.", "not_found");
    return secrets;
  }, 600);
