"use client";

import { Check, Copy, LogOut, Moon, RotateCcw, Sun } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState, type ReactNode } from "react";
import { PageHeader } from "@/components/layout/page-header";
import { Button } from "@/components/ui/button";
import { Segmented, Skeleton, Switch } from "@/components/ui/controls";
import { Modal } from "@/components/ui/modal";
import { formatDate } from "@/lib/format";
import { account } from "@/services/bank";
import { useBank } from "@/store/bank-store";
import { useToast } from "@/store/toast-store";

function Section({ title, children }: { title: string; children: ReactNode }) {
  return (
    <section className="surface rounded-[28px] px-5 py-4 sm:px-6">
      <h2 className="pt-1 pb-1 font-display text-[17px] font-semibold text-ink">{title}</h2>
      <div className="divide-y divide-line">{children}</div>
    </section>
  );
}

export default function ProfilePage() {
  const router = useRouter();
  const toast = useToast();
  const { user, prefs, updatePrefs, signOut, resetDemo, balanceVisible, toggleBalance } = useBank();
  const [copied, setCopied] = useState(false);
  const [confirm, setConfirm] = useState<"logout" | "reset" | null>(null);

  const copyAccount = async () => {
    try {
      await navigator.clipboard.writeText(`VEXA (fictício) · Agência ${account.agency} · Conta ${account.number}`);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      toast({ title: "Não foi possível copiar", tone: "error" });
    }
  };

  return (
    <>
      <PageHeader title="Perfil" subtitle="Dados, preferências e privacidade" back="/inicio" />
      {!user ? (
        <Skeleton className="h-96 rounded-[28px]" />
      ) : (
        <div className="grid grid-cols-1 gap-5 lg:grid-cols-2 lg:items-start">
          <div className="flex flex-col gap-5">
            <section className="surface relative overflow-hidden rounded-[28px] p-6">
              <div className="relative flex items-center gap-4">
                <span className="grid size-16 shrink-0 place-items-center rounded-full bg-surface-3 text-xl font-bold text-ink">{user.initials}</span>
                <div className="min-w-0">
                  <p className="truncate font-display text-lg font-semibold text-ink">{user.name}</p>
                  <p className="text-[13px] text-muted">Cliente desde {formatDate(user.memberSince)}</p>
                </div>
              </div>
              <dl className="relative mt-8 grid gap-4 text-sm sm:grid-cols-2">
                {[
                  ["E-mail", user.email],
                  ["Celular", user.phone],
                  ["CPF", user.cpfMasked],
                  ["Agência e conta", `${account.agency} · ${account.number}`],
                ].map(([k, v]) => (
                  <div key={k} className="min-w-0">
                    <dt className="text-[12px] text-muted">{k}</dt>
                    <dd className="mt-0.5 truncate font-medium text-ink">{v}</dd>
                  </div>
                ))}
              </dl>
              <Button variant="secondary" size="sm" className="relative mt-6" onClick={copyAccount}>
                {copied ? <Check className="size-4 text-positive" aria-hidden /> : <Copy className="size-4" aria-hidden />}
                {copied ? "Copiado" : "Copiar dados da conta"}
              </Button>
            </section>

            <Section title="Aparência">
              <div className="flex items-center justify-between gap-4 py-3.5">
                <div>
                  <p className="text-[15px] font-medium text-ink">Tema</p>
                  <p className="mt-0.5 text-[13px] text-muted">Escolha como o VEXA aparece para você.</p>
                </div>
                <Segmented
                  label="Tema"
                  className="w-[180px] shrink-0"
                  value={prefs.theme}
                  onChange={(theme) => updatePrefs({ theme })}
                  options={[
                    { value: "dark", label: "Escuro" },
                    { value: "light", label: "Claro" },
                  ]}
                />
              </div>
              <p className="flex items-center gap-2 py-3 text-[13px] text-faint">
                {prefs.theme === "dark" ? <Moon className="size-4" aria-hidden /> : <Sun className="size-4" aria-hidden />}
                Animações seguem a preferência de movimento reduzido do seu sistema.
              </p>
            </Section>
          </div>

          <div className="flex flex-col gap-5">
            <Section title="Notificações">
              <Switch label="Notificações no app" checked={prefs.notifications.push} onChange={(push) => updatePrefs({ notifications: { ...prefs.notifications, push } })} />
              <Switch label="Resumo por e-mail" description="Envio simulado, nenhum e-mail é disparado" checked={prefs.notifications.email} onChange={(email) => updatePrefs({ notifications: { ...prefs.notifications, email } })} />
              <Switch label="Pix recebido" checked={prefs.notifications.pixReceived} onChange={(pixReceived) => updatePrefs({ notifications: { ...prefs.notifications, pixReceived } })} />
              <Switch label="Compras no cartão" checked={prefs.notifications.cardPurchases} onChange={(cardPurchases) => updatePrefs({ notifications: { ...prefs.notifications, cardPurchases } })} />
            </Section>

            <Section title="Privacidade">
              <Switch label="Ocultar saldo agora" description="Esconde os valores em todas as telas" checked={!balanceVisible} onChange={toggleBalance} />
              <Switch
                label="Abrir com saldo oculto"
                description="Modo discreto ao entrar no app"
                checked={prefs.privacy.discreetMode}
                onChange={(discreetMode) => updatePrefs({ privacy: { ...prefs.privacy, discreetMode } })}
              />
              <Switch
                label="Compartilhar dados de uso"
                description="Desligado por padrão. Nenhum dado sai do seu navegador."
                checked={prefs.privacy.analytics}
                onChange={(analytics) => updatePrefs({ privacy: { ...prefs.privacy, analytics } })}
              />
            </Section>

            <section className="surface flex flex-col gap-3 rounded-[28px] p-5 sm:p-6">
              <Button variant="secondary" onClick={() => setConfirm("reset")} className="w-full">
                <RotateCcw className="size-4" aria-hidden /> Redefinir dados da demonstração
              </Button>
              <Button variant="danger" onClick={() => setConfirm("logout")} className="w-full">
                <LogOut className="size-4" aria-hidden /> Sair da demonstração
              </Button>
              <p className="pt-1 text-center text-[12px] leading-relaxed text-faint">
                VEXA é um projeto fictício. Nenhuma informação real é coletada.
              </p>
            </section>
          </div>
        </div>
      )}

      <Modal
        open={confirm !== null}
        onClose={() => setConfirm(null)}
        title={confirm === "reset" ? "Redefinir demonstração?" : "Sair da demonstração?"}
        description={
          confirm === "reset"
            ? "Saldo, cartões e histórico voltam ao estado inicial. Operações simuladas serão apagadas."
            : "Você volta para a tela de login. Seus dados simulados ficam salvos neste navegador."
        }
      >
        <div className="grid grid-cols-2 gap-3 pt-4">
          <Button variant="secondary" onClick={() => setConfirm(null)}>
            Cancelar
          </Button>
          <Button
            variant={confirm === "logout" ? "danger" : "primary"}
            onClick={() => {
              if (confirm === "reset") {
                resetDemo();
                toast({ title: "Demonstração redefinida" });
              } else {
                signOut();
                router.replace("/login");
              }
              setConfirm(null);
            }}
          >
            {confirm === "reset" ? "Redefinir" : "Sair"}
          </Button>
        </div>
      </Modal>
    </>
  );
}
