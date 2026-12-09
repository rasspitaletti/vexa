"use client";

/**
 * Estado central da demonstração. Guarda apenas dados fictícios no localStorage
 * (nunca senha ou token) para manter saldo e histórico coerentes entre as telas.
 */
import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useSyncExternalStore, type ReactNode } from "react";
import { defaultPreferences } from "@/data/mock";
import { fetchSnapshot, type Snapshot } from "@/services/bank";
import type { AppNotification, Card, CardSettings, Preferences, Transaction, User } from "@/types/bank";

const DATA_KEY = "vexa:demo-data";
const PREFS_KEY = "vexa:prefs";
const SESSION_KEY = "vexa:session";

type Status = "booting" | "signed-out" | "loading" | "ready";

interface State {
  status: Status;
  data: Snapshot | null;
  prefs: Preferences;
  balanceVisible: boolean;
}

type Action =
  | { type: "boot"; signedIn: boolean; data: Snapshot | null; prefs: Preferences }
  | { type: "loading" }
  | { type: "loaded"; data: Snapshot }
  | { type: "signed-out" }
  | { type: "prefs"; prefs: Preferences }
  | { type: "toggle-balance" }
  | { type: "transaction"; tx: Transaction; notify?: Omit<AppNotification, "id" | "date" | "read"> }
  | { type: "card"; id: string; patch: Partial<Card> }
  | { type: "notifications-read" }
  | { type: "reset-data" };

function reducer(state: State, action: Action): State {
  const data = state.data;
  switch (action.type) {
    case "boot":
      return {
        ...state,
        prefs: action.prefs,
        balanceVisible: !action.prefs.privacy.discreetMode,
        data: action.data,
        status: !action.signedIn ? "signed-out" : action.data ? "ready" : "loading",
      };
    case "loading":
      return { ...state, status: "loading" };
    case "loaded":
      return { ...state, data: action.data, status: "ready" };
    case "signed-out":
      return { ...state, status: "signed-out" };
    case "prefs":
      return { ...state, prefs: action.prefs };
    case "toggle-balance":
      return { ...state, balanceVisible: !state.balanceVisible };
    case "transaction": {
      if (!data) return state;
      const { tx, notify } = action;
      const delta = tx.direction === "entrada" ? tx.amount : -tx.amount;
      const notifications = notify
        ? [{ ...notify, id: `n_${tx.id}`, date: tx.date, read: false }, ...data.notifications]
        : data.notifications;
      return {
        ...state,
        data: { ...data, balance: data.balance + delta, transactions: [tx, ...data.transactions], notifications },
      };
    }
    case "card":
      if (!data) return state;
      return {
        ...state,
        data: { ...data, cards: data.cards.map((c) => (c.id === action.id ? { ...c, ...action.patch } : c)) },
      };
    case "notifications-read":
      if (!data) return state;
      return { ...state, data: { ...data, notifications: data.notifications.map((n) => ({ ...n, read: true })) } };
    case "reset-data":
      return { ...state, data: null, status: "loading" };
  }
}

function readJSON<T>(key: string): T | null {
  try {
    const raw = localStorage.getItem(key);
    return raw ? (JSON.parse(raw) as T) : null;
  } catch {
    return null;
  }
}

function writeJSON(key: string, value: unknown) {
  try {
    if (value === null) localStorage.removeItem(key);
    else localStorage.setItem(key, JSON.stringify(value));
  } catch {
    // Armazenamento indisponível (aba privada): a demo segue só em memória.
  }
}

interface BankContextValue {
  status: Status;
  user: User | null;
  data: Snapshot | null;
  prefs: Preferences;
  balanceVisible: boolean;
  signIn: () => void;
  signOut: () => void;
  toggleBalance: () => void;
  updatePrefs: (patch: Partial<Preferences>) => void;
  addTransaction: (tx: Transaction, notify?: Omit<AppNotification, "id" | "date" | "read">) => void;
  updateCard: (id: string, patch: Partial<Card>) => void;
  updateCardSettings: (id: string, patch: Partial<CardSettings>) => void;
  markNotificationsRead: () => void;
  resetDemo: () => void;
}

const BankContext = createContext<BankContextValue | null>(null);

export function BankProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, {
    status: "booting",
    data: null,
    prefs: defaultPreferences,
    balanceVisible: true,
  });
  const booted = useRef(false);

  useEffect(() => {
    const prefs = { ...defaultPreferences, ...readJSON<Preferences>(PREFS_KEY) };
    const signedIn = readJSON<boolean>(SESSION_KEY) === true;
    dispatch({ type: "boot", signedIn, data: signedIn ? readJSON<Snapshot>(DATA_KEY) : null, prefs });
    booted.current = true;
  }, []);

  // Carrega a "API" quando há sessão e ainda não há dados.
  useEffect(() => {
    if (state.status !== "loading") return;
    let alive = true;
    fetchSnapshot().then((data) => alive && dispatch({ type: "loaded", data }));
    return () => {
      alive = false;
    };
  }, [state.status]);

  useEffect(() => {
    if (booted.current && state.data) writeJSON(DATA_KEY, state.data);
  }, [state.data]);

  useEffect(() => {
    if (!booted.current) return;
    writeJSON(PREFS_KEY, state.prefs);
    document.documentElement.dataset.theme = state.prefs.theme;
  }, [state.prefs]);

  const signIn = useCallback(() => {
    writeJSON(SESSION_KEY, true);
    dispatch({ type: "boot", signedIn: true, data: readJSON<Snapshot>(DATA_KEY), prefs: state.prefs });
  }, [state.prefs]);

  const signOut = useCallback(() => {
    writeJSON(SESSION_KEY, null);
    dispatch({ type: "signed-out" });
  }, []);

  const value = useMemo<BankContextValue>(
    () => ({
      status: state.status,
      user: state.data?.user ?? null,
      data: state.data,
      prefs: state.prefs,
      balanceVisible: state.balanceVisible,
      signIn,
      signOut,
      toggleBalance: () => dispatch({ type: "toggle-balance" }),
      updatePrefs: (patch) => dispatch({ type: "prefs", prefs: { ...state.prefs, ...patch } }),
      addTransaction: (tx, notify) => dispatch({ type: "transaction", tx, notify }),
      updateCard: (id, patch) => dispatch({ type: "card", id, patch }),
      updateCardSettings: (id, patch) => {
        const card = state.data?.cards.find((c) => c.id === id);
        if (card) dispatch({ type: "card", id, patch: { settings: { ...card.settings, ...patch } } });
      },
      markNotificationsRead: () => dispatch({ type: "notifications-read" }),
      resetDemo: () => {
        writeJSON(DATA_KEY, null);
        dispatch({ type: "reset-data" });
      },
    }),
    [state, signIn, signOut],
  );

  return <BankContext.Provider value={value}>{children}</BankContext.Provider>;
}

const noopSubscribe = () => () => {};

export function useBank(): BankContextValue {
  const ctx = useContext(BankContext);
  if (!ctx) throw new Error("useBank precisa estar dentro de <BankProvider>.");
  // Durante a hidratação cada componente vê o mesmo estado do HTML do servidor (sem dados);
  // logo em seguida recebe os dados reais. Evita divergência quando um trecho hidrata tarde.
  const hydrated = useSyncExternalStore(noopSubscribe, () => true, () => false);
  return hydrated ? ctx : { ...ctx, status: "booting", data: null, user: null };
}
