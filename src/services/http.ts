/**
 * Camada de transporte simulada.
 * Contratos previstos do backend FastAPI — nenhum deles existe ainda e nenhuma requisição de rede é feita.
 * Para integrar: troque o corpo de `mockRequest` por `fetch(`${API_URL}${endpoint}`, ...)` e mantenha as assinaturas.
 */
export const ENDPOINTS = {
  login: "/auth/login",
  me: "/usuarios/me",
  accounts: "/contas",
  balance: "/contas/saldo",
  transactions: "/transacoes",
  transfers: "/transferencias",
  cards: "/cartoes",
} as const;

export type Endpoint = (typeof ENDPOINTS)[keyof typeof ENDPOINTS];

export class ApiError extends Error {
  constructor(
    message: string,
    public readonly code: string,
  ) {
    super(message);
  }
}

const wait = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** Simula latência de rede e devolve o resultado do handler local. */
export async function mockRequest<T>(_endpoint: Endpoint, handler: () => T, delay = 650): Promise<T> {
  await wait(delay + Math.random() * 250);
  return handler();
}
