/**
 * Dados fictícios da demonstração. Nenhum dado aqui é real.
 * Substituíveis pelas respostas dos endpoints FastAPI sem tocar nos componentes.
 */
import type {
  Account,
  AppNotification,
  Card,
  Category,
  Contact,
  Method,
  Preferences,
  Transaction,
  User,
} from "@/types/bank";

export const mockUser: User = {
  id: "usr_demo_01",
  name: "Marina Albuquerque Costa",
  firstName: "Marina",
  initials: "MA",
  email: "marina.costa@vexa.demo",
  phone: "(11) 9 8472-••••",
  cpfMasked: "***.482.913-**",
  memberSince: "2023-03-14T10:00:00.000Z",
};

export const mockAccount: Omit<Account, "balance"> = {
  id: "acc_demo_01",
  agency: "0001",
  number: "482913-7",
  pixKeys: [
    { type: "email", value: "marina.costa@vexa.demo" },
    { type: "telefone", value: "+55 11 98472-0000" },
    { type: "aleatoria", value: "7f3c2a91-4b6e-4d1a-9c8e-2e5f0b7a1d34" },
  ],
};

export const INITIAL_BALANCE = 1_874_236; // R$ 18.742,36
export const PIX_DAILY_LIMIT = 500_000; // R$ 5.000,00

export const mockContacts: Contact[] = [
  { id: "c1", name: "João Pedro Lima", bank: "Banco Aurora", pixKey: "joao.lima@email.demo", agency: "0412", account: "19284-3" },
  { id: "c2", name: "Ana Beatriz Rocha", bank: "Nimbus Bank", pixKey: "(21) 99812-4410", agency: "0001", account: "883012-9" },
  { id: "c3", name: "Carlos Eduardo Mendes", bank: "Cooperativa Sol", pixKey: "carlos.mendes@email.demo", agency: "3021", account: "55710-0" },
  { id: "c4", name: "Juliana Ferraz", bank: "VEXA", pixKey: "juliana.ferraz@vexa.demo", agency: "0001", account: "302118-4" },
  { id: "c5", name: "Rafael Nogueira", bank: "Banco Aurora", pixKey: "(31) 98877-1203", agency: "0715", account: "40921-7" },
];

export const fictitiousBanks = ["VEXA", "Banco Aurora", "Nimbus Bank", "Cooperativa Sol", "Banco Horizonte"];

export const EXAMPLE_BOLETO = "34191790010104351004791020150008291070000025990";

type Item = [title: string, category: Category, dir: "entrada" | "saida", reais: number, method: Method, counterparty?: string];
type Seed = [daysAgo: number, hour: number, ...item: Item];

const recent: Seed[] = [
  [0, 9, "Café Grão Fino", "alimentacao", "saida", 18.9, "cartao"],
  [0, 8, "Rota Mobilidade", "transporte", "saida", 23.4, "cartao"],
  [1, 20, "Pix recebido", "transferencia", "entrada", 150, "pix", "Ana Beatriz Rocha"],
  [1, 13, "Restaurante Sabor de Minas", "alimentacao", "saida", 64.5, "cartao"],
  [2, 19, "Supermercado Vila Nova", "mercado", "saida", 387.12, "cartao"],
  [3, 11, "Farmácia Bem Viver", "saude", "saida", 92.3, "cartao"],
  [3, 8, "Rota Mobilidade", "transporte", "saida", 31.8, "cartao"],
  [4, 21, "Streamflix", "assinaturas", "saida", 39.9, "cartao"],
  [5, 16, "Pix enviado", "transferencia", "saida", 80, "pix", "João Pedro Lima"],
  [6, 12, "Livraria Capitu", "educacao", "saida", 119.9, "cartao"],
  [7, 18, "Cinema Paradiso", "lazer", "saida", 72, "cartao"],
  [8, 10, "Conecta Fibra Internet", "contas", "saida", 129.9, "boleto"],
  [9, 15, "Pix recebido", "transferencia", "entrada", 420, "pix", "Carlos Eduardo Mendes"],
  [10, 19, "Supermercado Vila Nova", "mercado", "saida", 254.67, "cartao"],
  [11, 7, "Academia Pulso", "saude", "saida", 119, "cartao"],
  [12, 14, "Rendimento Reserva VEXA", "investimentos", "entrada", 86.41, "ted"],
  [14, 20, "Atelier Linho", "compras", "saida", 289, "cartao"],
  [16, 12, "Restaurante Sabor de Minas", "alimentacao", "saida", 58.9, "cartao"],
  [18, 9, "Posto Litoral", "transporte", "saida", 210.35, "cartao"],
  [20, 18, "Sonora Música", "assinaturas", "saida", 21.9, "cartao"],
  [22, 15, "Pix enviado", "transferencia", "saida", 300, "pix", "Juliana Ferraz"],
  [25, 11, "Escola de Idiomas Ponte", "educacao", "saida", 489, "boleto"],
  [27, 20, "Supermercado Vila Nova", "mercado", "saida", 341.2, "cartao"],
  [33, 13, "Atelier Linho", "compras", "saida", 179.9, "cartao"],
  [38, 19, "Cinema Paradiso", "lazer", "saida", 56, "cartao"],
  [41, 16, "Pix recebido", "transferencia", "entrada", 250, "pix", "Rafael Nogueira"],
];

/** Lançamentos mensais (6 meses) + variáveis recentes, relativos à data atual. */
export function buildMockTransactions(now = new Date()): Transaction[] {
  const list: Transaction[] = [];
  let n = 0;
  const push = (date: Date, [title, category, direction, reais, method, counterparty]: Item) => {
    list.push({
      id: `tx_${String(++n).padStart(4, "0")}`,
      title,
      category,
      direction,
      amount: Math.round(reais * 100),
      date: date.toISOString(),
      method,
      counterparty,
      authCode: `VX${(n * 7919).toString(36).toUpperCase().padStart(6, "0")}`,
    });
  };

  recent.forEach(([days, hour, ...item], i) => {
    const d = new Date(now);
    d.setDate(d.getDate() - days);
    d.setHours(hour, (days * 17) % 60, 0, 0);
    // Lançamentos "de hoje" nunca ficam no futuro.
    if (d > now) d.setTime(now.getTime() - 60_000 * 37 * (i + 1));
    push(d, item);
  });

  for (let m = 0; m < 6; m++) {
    const at = (day: number, hour: number) => {
      const d = new Date(now.getFullYear(), now.getMonth() - m, day, hour, 12);
      return d <= now ? d : null;
    };
    const variation = [1, 0.94, 1.06, 0.98, 1.03, 0.92][m];
    const monthly: Seed[] = [
      [5, 8, "Salário", "salario", "entrada", 12480, "salario", "Lumen Tecnologia Ltda."],
      [6, 10, "Aluguel", "moradia", "saida", 3200, "boleto", "Imobiliária Jardins"],
      [10, 9, "Energia elétrica", "contas", "saida", 238.4 * variation, "boleto"],
      [12, 9, "Fatura cartão VEXA", "contas", "saida", 2410.88 * variation, "fatura"],
      [20, 14, "Freelance — Estúdio Prisma", "salario", "entrada", 1800 * variation, "ted", "Estúdio Prisma"],
      [24, 19, "Supermercado Vila Nova", "mercado", "saida", 612.3 * variation, "cartao"],
    ];
    for (const [day, hour, ...item] of monthly) {
      const d = at(day, hour);
      if (d) push(d, item);
    }
  }

  return list.sort((a, b) => +new Date(b.date) - +new Date(a.date));
}

export function buildMockCards(now = new Date()): Card[] {
  const due = new Date(now.getFullYear(), now.getMonth() + 1, 10).toISOString();
  const closing = new Date(now.getFullYear(), now.getMonth() + 1, 3).toISOString();
  const exp = (y: number, m: string) => `${m}/${String((now.getFullYear() + y) % 100).padStart(2, "0")}`;
  return [
    {
      id: "card_essencial",
      label: "Essencial",
      kind: "Crédito",
      format: "Físico",
      variant: "obsidian",
      last4: "4821",
      holder: "MARINA A COSTA",
      expiry: exp(4, "09"),
      limit: 1_500_000,
      used: 328_490,
      invoice: { amount: 291_745, dueDate: due, closingDate: closing },
      locked: false,
      settings: { online: true, contactless: true, international: false },
    },
    {
      id: "card_viagem",
      label: "Viagem",
      kind: "Crédito",
      format: "Físico",
      variant: "silver",
      last4: "7315",
      holder: "MARINA A COSTA",
      expiry: exp(5, "03"),
      limit: 800_000,
      used: 112_030,
      invoice: { amount: 98_420, dueDate: due, closingDate: closing },
      locked: false,
      settings: { online: true, contactless: true, international: true },
    },
    {
      id: "card_virtual",
      label: "Virtual",
      kind: "Débito",
      format: "Virtual",
      variant: "graphite",
      last4: "0937",
      holder: "MARINA A COSTA",
      expiry: exp(2, "11"),
      limit: 200_000,
      used: 6_180,
      invoice: { amount: 6_180, dueDate: due, closingDate: closing },
      locked: false,
      settings: { online: true, contactless: false, international: false },
    },
  ];
}

export const defaultPreferences: Preferences = {
  theme: "dark",
  notifications: { push: true, email: false, pixReceived: true, cardPurchases: true },
  privacy: { discreetMode: false, analytics: false },
};

export function buildMockNotifications(now = new Date()): AppNotification[] {
  const ago = (h: number) => new Date(now.getTime() - h * 3_600_000).toISOString();
  return [
    { id: "n1", title: "Pix recebido", body: "Ana Beatriz Rocha enviou R$ 150,00.", date: ago(14), read: false },
    { id: "n2", title: "Fatura fechando", body: "A fatura do cartão Essencial fecha em breve.", date: ago(30), read: false },
    { id: "n3", title: "Boas-vindas ao VEXA", body: "Esta é uma conta demonstrativa. Explore à vontade.", date: ago(80), read: true },
  ];
}

export const categoryLabel: Record<Category, string> = {
  alimentacao: "Alimentação",
  mercado: "Mercado",
  transporte: "Transporte",
  moradia: "Moradia",
  contas: "Contas",
  lazer: "Lazer",
  saude: "Saúde",
  compras: "Compras",
  assinaturas: "Assinaturas",
  educacao: "Educação",
  salario: "Renda",
  transferencia: "Transferências",
  investimentos: "Investimentos",
};

export const methodLabel: Record<Method, string> = {
  pix: "Pix",
  cartao: "Cartão de crédito",
  boleto: "Boleto",
  ted: "Transferência",
  salario: "Crédito em conta",
  fatura: "Débito automático",
};

/**
 * Numeração fictícia: prefixo 9 (fora das bandeiras de pagamento) e dígito verificador
 * propositalmente inválido no algoritmo de Luhn. Não corresponde a nenhum cartão real.
 */
export const mockCardSecrets: Record<string, { number: string; cvv: string }> = {
  card_essencial: { number: "9104 2207 5531 4821", cvv: "418" },
  card_viagem: { number: "9104 2207 8846 7315", cvv: "062" },
  card_virtual: { number: "9104 2207 1309 0937", cvv: "735" },
};
