"use client";

import { Barcode, ChevronDown, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useId, useState, type FormEvent } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { ErrorState, Processing, ReviewPanel, StepTransition, type FlowStep } from "@/components/operations/flow";
import { ReceiptView } from "@/components/operations/receipt-view";
import { Button } from "@/components/ui/button";
import { Segmented, Skeleton } from "@/components/ui/controls";
import { Field, MoneyField } from "@/components/ui/field";
import { EXAMPLE_BOLETO, fictitiousBanks, mockContacts } from "@/data/mock";
import { cn } from "@/lib/cn";
import { formatBRL, formatDate } from "@/lib/format";
import { maskBoleto, parseBoleto } from "@/lib/validation";
import { lookupBoleto, payBoleto, sendTransfer } from "@/services/bank";
import { ApiError } from "@/services/http";
import { useBank } from "@/store/bank-store";
import type { BoletoPayload, OperationResult, Receipt, ReceiptLine, TransferPayload } from "@/types/bank";

type Kind = "boleto" | "transferencia";

export default function PaymentsPage() {
  const { data } = useBank();
  const [kind, setKind] = useState<Kind>("boleto");
  return (
    <>
      <PageHeader title="Pagamentos" subtitle="Boletos e transferências simuladas" back="/inicio" />
      <div className="mx-auto max-w-[620px]">
        <Segmented
          label="Tipo de operação"
          className="mb-6"
          value={kind}
          onChange={setKind}
          options={[
            { value: "boleto", label: "Pagar boleto" },
            { value: "transferencia", label: "Transferir" },
          ]}
        />
        {!data ? <Skeleton className="h-96 rounded-[28px]" /> : kind === "boleto" ? <BoletoFlow key="b" /> : <TransferFlow key="t" />}
      </div>
    </>
  );
}

/** Etapas compartilhadas: revisão → processamento → comprovante ou erro. */
function useOperation() {
  const { addTransaction } = useBank();
  const [step, setStep] = useState<FlowStep>("form");
  const [failure, setFailure] = useState("");
  const [receipt, setReceipt] = useState<Receipt | null>(null);

  const run = async (op: () => Promise<OperationResult>, notify: { title: string; body: string }) => {
    setStep("processing");
    try {
      const res = await op();
      addTransaction(res.transaction, notify);
      setReceipt(res.receipt);
      setStep("done");
    } catch (err) {
      setFailure(err instanceof ApiError ? err.message : "Erro inesperado na simulação.");
      setStep("error");
    }
  };
  return { step, setStep, failure, receipt, run };
}

function Outcome({ op, confirm, review, onRestart, restartLabel }: { op: ReturnType<typeof useOperation>; confirm: () => void; review: { amount: number; lines: ReceiptLine[]; label: string }; onRestart: () => void; restartLabel: string }) {
  const router = useRouter();
  if (op.step === "review") return <ReviewPanel amount={review.amount} lines={review.lines} confirmLabel={review.label} onBack={() => op.setStep("form")} onConfirm={confirm} />;
  if (op.step === "processing") return <Processing />;
  if (op.step === "error") return <ErrorState message={op.failure} onRetry={confirm} onBack={() => op.setStep("form")} />;
  if (op.step === "done" && op.receipt)
    return (
      <>
        <ReceiptView receipt={op.receipt} onDone={() => router.push("/inicio")} />
        <Button variant="ghost" className="mt-3 w-full" onClick={onRestart}>
          {restartLabel}
        </Button>
      </>
    );
  return null;
}

function BoletoFlow() {
  const { data } = useBank();
  const balance = data?.balance ?? 0;
  const op = useOperation();
  const [line, setLine] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [payload, setPayload] = useState<BoletoPayload | null>(null);

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    const parsed = parseBoleto(line);
    if (!parsed) return setError("A linha digitável precisa ter 47 números. Use o boleto de exemplo para testar.");
    if (parsed.amount > balance) return setError(`Saldo insuficiente. Disponível: ${formatBRL(balance)}.`);
    setLoading(true);
    const info = await lookupBoleto(parsed.digits, parsed.amount);
    setPayload({ line: parsed.digits, ...info });
    setLoading(false);
    op.setStep("review");
  };

  const confirm = () => payload && op.run(() => payBoleto(payload, balance), { title: "Boleto pago", body: `${formatBRL(payload.amount)} para ${payload.beneficiary}.` });

  return (
    <section className="surface rounded-[28px] p-5 sm:p-7" aria-live="polite">
      <StepTransition step={op.step}>
        {op.step === "form" ? (
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <div className="flex items-center gap-4 rounded-3xl bg-surface-2 p-4">
              <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-surface-3 text-ink">
                <Barcode className="size-6" aria-hidden />
              </span>
              <p className="text-sm text-muted">Digite ou cole a linha digitável. O valor é lido do próprio código.</p>
            </div>
            <Field
              label="Linha digitável"
              inputMode="numeric"
              autoComplete="off"
              placeholder="00000.00000 00000.000000 00000.000000 0 00000000000000"
              value={maskBoleto(line)}
              onChange={(e) => {
                setLine(e.target.value.replace(/\D/g, ""));
                setError("");
              }}
              error={error}
              hint={`${line.length}/47 números`}
            />
            <button type="button" onClick={() => { setLine(EXAMPLE_BOLETO); setError(""); }} className="flex items-center gap-2 self-start text-[13px] font-semibold text-accent hover:underline">
              <FileText className="size-4" aria-hidden /> Usar boleto de exemplo
            </button>
            <Button type="submit" size="lg" loading={loading} className="w-full">
              {loading ? "Consultando boleto" : "Continuar"}
            </Button>
          </form>
        ) : (
          payload && (
            <Outcome
              op={op}
              confirm={confirm}
              review={{
                amount: payload.amount,
                label: "Pagar boleto",
                lines: [
                  { label: "Beneficiário", value: payload.beneficiary },
                  { label: "Vencimento", value: formatDate(payload.dueDate) },
                  { label: "Saldo após", value: formatBRL(balance - payload.amount) },
                ],
              }}
              restartLabel="Pagar outro boleto"
              onRestart={() => {
                setLine("");
                op.setStep("form");
              }}
            />
          )
        )}
      </StepTransition>
    </section>
  );
}

const emptyTransfer = { name: "", bank: fictitiousBanks[1], agency: "", account: "", description: "" };

function TransferFlow() {
  const { data } = useBank();
  const balance = data?.balance ?? 0;
  const op = useOperation();
  const bankId = useId();
  const [form, setForm] = useState(emptyTransfer);
  const [amount, setAmount] = useState(0);
  const [errors, setErrors] = useState<Partial<Record<"name" | "agency" | "account" | "amount", string>>>({});
  const [payload, setPayload] = useState<TransferPayload | null>(null);

  const set = (k: keyof typeof form) => (v: string) => {
    setForm((f) => ({ ...f, [k]: v }));
    setErrors((e) => ({ ...e, [k]: undefined }));
  };

  const submit = (e: FormEvent) => {
    e.preventDefault();
    const next: typeof errors = {};
    if (form.name.trim().split(/\s+/).length < 2) next.name = "Informe nome e sobrenome.";
    if (!/^\d{4}$/.test(form.agency)) next.agency = "4 números.";
    if (!/^\d{4,10}-?\d$/.test(form.account)) next.account = "Ex.: 12345-6";
    if (amount <= 0) next.amount = "Informe um valor.";
    else if (amount > balance) next.amount = `Saldo insuficiente. Disponível: ${formatBRL(balance)}.`;
    setErrors(next);
    if (Object.keys(next).length) return;
    setPayload({ ...form, name: form.name.trim(), amount, description: form.description.trim() || undefined });
    op.setStep("review");
  };

  const confirm = () => payload && op.run(() => sendTransfer(payload, balance), { title: "Transferência enviada", body: `${formatBRL(payload.amount)} para ${payload.name}.` });

  return (
    <section className="surface rounded-[28px] p-5 sm:p-7" aria-live="polite">
      <StepTransition step={op.step}>
        {op.step === "form" ? (
          <form onSubmit={submit} noValidate className="flex flex-col gap-5">
            <div>
              <p className="mb-2.5 text-[13px] font-medium text-muted">Preencher com um contato</p>
              <div className="scrollbar-none -mx-1 flex gap-2 overflow-x-auto px-1">
                {mockContacts.map((c) => (
                  <button
                    key={c.id}
                    type="button"
                    onClick={() => {
                      setForm((f) => ({ ...f, name: c.name, bank: c.bank, agency: c.agency, account: c.account }));
                      setErrors({});
                    }}
                    className={cn(
                      "press h-9 shrink-0 rounded-full border px-3.5 text-[13px] font-semibold",
                      form.name === c.name ? "border-primary bg-primary text-primary-ink" : "border-line bg-surface-2 text-muted hover:text-ink",
                    )}
                  >
                    {c.name.split(" ").slice(0, 2).join(" ")}
                  </button>
                ))}
              </div>
            </div>

            <Field label="Nome do favorecido" autoComplete="off" value={form.name} onChange={(e) => set("name")(e.target.value)} error={errors.name} />

            <div>
              <label htmlFor={bankId} className="mb-1.5 block text-[13px] font-medium text-muted">
                Instituição (fictícia)
              </label>
              <div className="relative">
                <select
                  id={bankId}
                  value={form.bank}
                  onChange={(e) => set("bank")(e.target.value)}
                  className="h-12 w-full appearance-none rounded-2xl border border-line bg-surface-2 px-4 text-[15px] text-ink outline-none focus:border-accent"
                >
                  {fictitiousBanks.map((b) => (
                    <option key={b}>{b}</option>
                  ))}
                </select>
                <ChevronDown className="pointer-events-none absolute top-1/2 right-4 size-4 -translate-y-1/2 text-muted" aria-hidden />
              </div>
            </div>

            <div className="grid grid-cols-[0.8fr_1.2fr] gap-3">
              <Field label="Agência" inputMode="numeric" maxLength={4} value={form.agency} onChange={(e) => set("agency")(e.target.value.replace(/\D/g, ""))} error={errors.agency} />
              <Field label="Conta com dígito" inputMode="numeric" maxLength={12} value={form.account} onChange={(e) => set("account")(e.target.value.replace(/[^\d-]/g, ""))} error={errors.account} />
            </div>

            <MoneyField value={amount} onChange={(v) => { setAmount(v); setErrors((e) => ({ ...e, amount: undefined })); }} error={errors.amount} hint={`Saldo disponível ${formatBRL(balance)}`} />

            <Field label="Descrição (opcional)" maxLength={60} value={form.description} onChange={(e) => set("description")(e.target.value)} />

            <Button type="submit" size="lg" className="w-full">
              Continuar
            </Button>
          </form>
        ) : (
          payload && (
            <Outcome
              op={op}
              confirm={confirm}
              review={{
                amount: payload.amount,
                label: "Transferir",
                lines: [
                  { label: "Para", value: payload.name },
                  { label: "Instituição", value: `${payload.bank} (fictícia)` },
                  { label: "Agência e conta", value: `${payload.agency} · ${payload.account}` },
                  ...(payload.description ? [{ label: "Descrição", value: payload.description }] : []),
                  { label: "Saldo após", value: formatBRL(balance - payload.amount) },
                ],
              }}
              restartLabel="Fazer outra transferência"
              onRestart={() => {
                setForm(emptyTransfer);
                setAmount(0);
                op.setStep("form");
              }}
            />
          )
        )}
      </StepTransition>
    </section>
  );
}
