"use client";

import { Check, Copy, Download, Search } from "lucide-react";
import { useRouter, useSearchParams } from "next/navigation";
import { Suspense, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { FakeQr } from "@/components/operations/fake-qr";
import { ErrorState, Processing, ReviewPanel, StepTransition, type FlowStep } from "@/components/operations/flow";
import { ReceiptView } from "@/components/operations/receipt-view";
import { Button } from "@/components/ui/button";
import { Segmented, Skeleton } from "@/components/ui/controls";
import { Field, MoneyField } from "@/components/ui/field";
import { PIX_DAILY_LIMIT, mockContacts } from "@/data/mock";
import { cn } from "@/lib/cn";
import { formatBRL } from "@/lib/format";
import { detectPixKey, pixKeyLabel } from "@/lib/validation";
import { account, lookupPixKey, sendPix, simulateIncomingPix } from "@/services/bank";
import { ApiError } from "@/services/http";
import { useBank } from "@/store/bank-store";
import { useToast } from "@/store/toast-store";
import type { PixPayload, Receipt } from "@/types/bank";

type Mode = "enviar" | "receber";

export default function PixPage() {
  return (
    <>
      <PageHeader title="Pix" subtitle="Transferências instantâneas simuladas" back="/inicio" />
      <Suspense fallback={<Skeleton className="h-96 rounded-[28px]" />}>
        <PixContent />
      </Suspense>
    </>
  );
}

function PixContent() {
  const params = useSearchParams();
  const router = useRouter();
  const mode: Mode = params.get("modo") === "receber" ? "receber" : "enviar";
  const { data } = useBank();

  return (
    <div className="mx-auto max-w-[620px]">
      <Segmented
        label="Modo do Pix"
        className="mb-6"
        value={mode}
        onChange={(m) => router.replace(m === "receber" ? "/pix?modo=receber" : "/pix", { scroll: false })}
        options={[
          { value: "enviar", label: "Enviar" },
          { value: "receber", label: "Receber" },
        ]}
      />
      {!data ? <Skeleton className="h-96 rounded-[28px]" /> : mode === "enviar" ? <SendPix /> : <ReceivePix />}
    </div>
  );
}

function SendPix() {
  const router = useRouter();
  const { data, addTransaction } = useBank();
  const balance = data?.balance ?? 0;
  const [step, setStep] = useState<FlowStep>("form");
  const [key, setKey] = useState("");
  const [amount, setAmount] = useState(0);
  const [message, setMessage] = useState("");
  const [errors, setErrors] = useState<{ key?: string; amount?: string }>({});
  const [looking, setLooking] = useState(false);
  const [payload, setPayload] = useState<PixPayload | null>(null);
  const [bank, setBank] = useState("");
  const [failure, setFailure] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const keyType = detectPixKey(key);

  const review = async (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (!keyType) next.key = "Use um CPF, e-mail, celular ou chave aleatória válida.";
    if (amount <= 0) next.amount = "Informe um valor.";
    else if (amount > balance) next.amount = `Saldo insuficiente. Disponível: ${formatBRL(balance)}.`;
    setErrors(next);
    if (Object.keys(next).length || !keyType) return;
    setLooking(true);
    try {
      const found = await lookupPixKey(key, keyType);
      setPayload({ key: key.trim(), keyType, recipientName: found.name, amount, description: message.trim() || undefined });
      setBank(found.bank);
      setStep("review");
    } catch (err) {
      setErrors({ key: err instanceof ApiError ? err.message : "Não foi possível consultar a chave." });
    } finally {
      setLooking(false);
    }
  };

  const confirm = async () => {
    if (!payload) return;
    setStep("processing");
    try {
      const res = await sendPix(payload, balance);
      addTransaction(res.transaction, { title: "Pix enviado", body: `${formatBRL(payload.amount)} para ${payload.recipientName}.` });
      setReceipt(res.receipt);
      setStep("done");
    } catch (err) {
      setFailure(err instanceof ApiError ? err.message : "Erro inesperado na simulação.");
      setStep("error");
    }
  };

  const restart = () => {
    setKey("");
    setAmount(0);
    setMessage("");
    setPayload(null);
    setStep("form");
  };

  return (
    <section className="surface rounded-[28px] p-5 sm:p-7" aria-live="polite">
      <StepTransition step={step}>
        {step === "form" && (
          <form onSubmit={review} noValidate className="flex flex-col gap-6">
            <div>
              <p className="mb-3 text-[13px] font-medium text-muted">Contatos frequentes</p>
              <ul className="scrollbar-none -mx-1 flex gap-3 overflow-x-auto px-1 pb-1">
                {mockContacts.map((c) => {
                  const active = key === c.pixKey;
                  return (
                    <li key={c.id}>
                      <button type="button" onClick={() => setKey(c.pixKey)} className="press flex w-[72px] flex-col items-center gap-2" aria-pressed={active}>
                        <span
                          className={cn(
                            "grid size-14 place-items-center rounded-full border text-sm font-bold transition-colors",
                            active ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface-2 text-ink",
                          )}
                        >
                          {c.name.split(" ").map((p) => p[0]).slice(0, 2).join("")}
                        </span>
                        <span className="w-full truncate text-center text-[12px] text-muted">{c.name.split(" ")[0]}</span>
                      </button>
                    </li>
                  );
                })}
              </ul>
            </div>

            <Field
              label="Chave Pix"
              placeholder="CPF, e-mail, celular ou chave aleatória"
              value={key}
              autoComplete="off"
              onChange={(e) => {
                setKey(e.target.value);
                setErrors((x) => ({ ...x, key: undefined }));
              }}
              error={errors.key}
              hint={keyType ? `Chave do tipo ${pixKeyLabel[keyType]}` : "Ex.: joao.lima@email.demo ou (21) 99812-4410"}
              leading={<Search className="size-[18px] shrink-0 text-faint" aria-hidden />}
              trailing={keyType && <Check className="size-[18px] shrink-0 text-positive" aria-label="Chave válida" />}
            />

            <MoneyField
              value={amount}
              onChange={(v) => {
                setAmount(v);
                setErrors((x) => ({ ...x, amount: undefined }));
              }}
              error={errors.amount}
              hint={`Saldo disponível ${formatBRL(balance)} · limite diário ${formatBRL(PIX_DAILY_LIMIT)}`}
            />

            <Field label="Mensagem (opcional)" placeholder="Ex.: jantar de sexta" maxLength={80} value={message} onChange={(e) => setMessage(e.target.value)} />

            <Button type="submit" size="lg" loading={looking} className="w-full">
              {looking ? "Consultando chave" : "Continuar"}
            </Button>
          </form>
        )}

        {step === "review" && payload && (
          <ReviewPanel
            amount={payload.amount}
            onBack={() => setStep("form")}
            onConfirm={confirm}
            confirmLabel="Enviar Pix"
            lines={[
              { label: "Para", value: payload.recipientName },
              { label: "Instituição", value: `${bank} (fictícia)` },
              { label: pixKeyLabel[payload.keyType], value: payload.key },
              ...(payload.description ? [{ label: "Mensagem", value: payload.description }] : []),
              { label: "Saldo após", value: formatBRL(balance - payload.amount) },
            ]}
          />
        )}
        {step === "processing" && <Processing label="Enviando Pix" />}
        {step === "error" && <ErrorState message={failure} onRetry={confirm} onBack={() => setStep("form")} />}
        {step === "done" && receipt && (
          <>
            <ReceiptView receipt={receipt} onDone={() => router.push("/inicio")} />
            <Button variant="ghost" className="mt-3 w-full" onClick={restart}>
              Fazer outro Pix
            </Button>
          </>
        )}
      </StepTransition>
    </section>
  );
}

function ReceivePix() {
  const { addTransaction } = useBank();
  const toast = useToast();
  const [amount, setAmount] = useState(0);
  const [keyIndex, setKeyIndex] = useState(0);
  const [simulating, setSimulating] = useState(false);
  const [copied, setCopied] = useState<string | null>(null);
  const key = account.pixKeys[keyIndex];

  const copy = async (value: string) => {
    try {
      await navigator.clipboard.writeText(value);
      setCopied(value);
      setTimeout(() => setCopied(null), 1600);
    } catch {
      toast({ title: "Não foi possível copiar", tone: "error" });
    }
  };

  const simulate = async () => {
    setSimulating(true);
    const value = amount || (Math.floor(Math.random() * 25) + 3) * 1000;
    const tx = await simulateIncomingPix(value);
    addTransaction(tx, { title: "Pix recebido", body: `${tx.counterparty} enviou ${formatBRL(value)}.` });
    setSimulating(false);
    toast({ title: `Você recebeu ${formatBRL(value)}`, description: `Pix simulado de ${tx.counterparty}.` });
  };

  return (
    <div className="flex flex-col gap-5">
      <section className="surface rounded-[28px] p-5 sm:p-7">
        <div className="grid items-center gap-6 sm:grid-cols-[200px_1fr]">
          <div className="mx-auto w-[200px] rounded-3xl bg-white p-3">
            <FakeQr seed={`${key.value}:${amount}`} className="block w-full" />
          </div>
          <div className="min-w-0">
            <MoneyField label="Valor a receber (opcional)" value={amount} onChange={setAmount} hint="Deixe zerado para o pagador escolher." />
            <p className="mt-4 text-[13px] leading-relaxed text-faint">QR Code ilustrativo. Não pode ser lido por aplicativos reais.</p>
          </div>
        </div>
      </section>

      <section className="surface rounded-[28px] p-5 sm:p-7">
        <h2 className="font-display text-[17px] font-semibold text-ink">Suas chaves</h2>
        <ul className="mt-3 divide-y divide-line">
          {account.pixKeys.map((k, i) => (
            <li key={k.value} className="flex items-center gap-3 py-3">
              <button
                type="button"
                onClick={() => setKeyIndex(i)}
                aria-pressed={i === keyIndex}
                className={cn("size-5 shrink-0 rounded-full border-2 transition-colors", i === keyIndex ? "border-accent bg-accent shadow-[inset_0_0_0_3px_var(--surface)]" : "border-line-strong")}
                aria-label={`Usar chave ${pixKeyLabel[k.type]} no QR Code`}
              />
              <div className="min-w-0 flex-1">
                <p className="text-[12px] text-muted">{pixKeyLabel[k.type]}</p>
                <p className="truncate text-[15px] font-medium text-ink">{k.value}</p>
              </div>
              <button
                type="button"
                onClick={() => copy(k.value)}
                className="press grid size-10 shrink-0 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink"
                aria-label={`Copiar chave ${pixKeyLabel[k.type]}`}
              >
                {copied === k.value ? <Check className="size-[18px] text-positive" /> : <Copy className="size-[18px]" />}
              </button>
            </li>
          ))}
        </ul>
      </section>

      <Button size="lg" variant="secondary" loading={simulating} onClick={simulate} className="w-full">
        {!simulating && <Download className="size-4" aria-hidden />}
        Simular recebimento {amount ? formatBRL(amount) : ""}
      </Button>
    </div>
  );
}
