"use client";

import { AnimatePresence, motion } from "motion/react";
import { ArrowLeft, Eye, EyeOff, Mail, LockKeyhole } from "lucide-react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useState, type FormEvent } from "react";
import { DemoBadge, Logo, VexaRing } from "@/components/brand/logo";
import { HeroCards } from "@/components/landing/hero-visual";
import { Button } from "@/components/ui/button";
import { Field } from "@/components/ui/field";
import { Modal } from "@/components/ui/modal";
import { isEmail } from "@/lib/validation";
import { login } from "@/services/bank";
import { ApiError } from "@/services/http";
import { useBank } from "@/store/bank-store";
import { useToast } from "@/store/toast-store";

export default function LoginPage() {
  const router = useRouter();
  const { status, signIn } = useBank();
  const toast = useToast();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [touched, setTouched] = useState({ email: false, password: false });
  const [loading, setLoading] = useState(false);
  const [formError, setFormError] = useState("");
  const [entering, setEntering] = useState(false);
  const [recoverOpen, setRecoverOpen] = useState(false);
  const [recoverKey, setRecoverKey] = useState(0);

  useEffect(() => {
    if (!entering && (status === "ready" || status === "loading")) router.replace("/inicio");
  }, [status, entering, router]);

  const emailError = touched.email && !isEmail(email) ? "Digite um e-mail válido, como nome@exemplo.com." : undefined;
  const passwordError = touched.password && password.length < 6 ? "A senha precisa ter pelo menos 6 caracteres." : undefined;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setTouched({ email: true, password: true });
    setFormError("");
    if (!isEmail(email) || password.length < 6) return;
    setLoading(true);
    try {
      await login(email, password);
      setPassword(""); // a senha não fica em memória após o login
      setEntering(true);
      setTimeout(() => {
        signIn();
        router.replace("/inicio");
      }, 1100);
    } catch (err) {
      setFormError(err instanceof ApiError ? err.message : "Não foi possível entrar agora. Tente de novo.");
      setLoading(false);
    }
  };

  return (
    <div className="grid min-h-dvh lg:grid-cols-[1.1fr_1fr]">
      {/* Painel da marca (desktop) */}
      <aside className="relative hidden overflow-hidden border-r border-line bg-surface lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="spotlight absolute inset-0" aria-hidden />
        <Link href="/" className="relative">
          <Logo />
        </Link>
        <div className="relative px-10">
          <HeroCards />
        </div>
        <p className="relative max-w-sm text-[15px] leading-relaxed text-muted">
          Conta, cartão e Pix num só lugar. Esta é uma demonstração: nenhum dado real é solicitado ou armazenado.
        </p>
      </aside>

      <main className="relative flex flex-col px-5 pt-[max(1.25rem,env(safe-area-inset-top))] pb-8 sm:px-10">
        <div className="spotlight pointer-events-none absolute inset-x-0 top-0 h-72 lg:hidden" aria-hidden />
        <div className="relative flex items-center justify-between">
          <Link href="/" className="press -ml-2 flex h-10 items-center gap-1 rounded-xl px-2 text-sm font-semibold text-muted hover:text-ink">
            <ArrowLeft className="size-4" aria-hidden /> Início
          </Link>
          <DemoBadge />
        </div>

        <div className="relative mx-auto flex w-full max-w-[400px] flex-1 flex-col justify-center py-10">
          <Logo className="lg:hidden" />
          <h1 className="mt-8 font-display text-[30px] font-semibold tracking-tight text-ink lg:mt-0">Acesse sua conta</h1>
          <p className="mt-2 text-[15px] text-muted">Entre com qualquer e-mail e uma senha de 6 ou mais caracteres.</p>

          <form onSubmit={submit} noValidate className="mt-8 flex flex-col gap-4">
            <Field
              label="E-mail"
              type="email"
              autoComplete="email"
              inputMode="email"
              placeholder="voce@exemplo.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, email: true }))}
              error={emailError}
              leading={<Mail className="size-[18px] shrink-0 text-faint" aria-hidden />}
            />
            <Field
              label="Senha"
              type={showPassword ? "text" : "password"}
              autoComplete="current-password"
              placeholder="••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              onBlur={() => setTouched((t) => ({ ...t, password: true }))}
              error={passwordError}
              leading={<LockKeyhole className="size-[18px] shrink-0 text-faint" aria-hidden />}
              trailing={
                <button
                  type="button"
                  onClick={() => setShowPassword((v) => !v)}
                  className="press -mr-1.5 grid size-9 place-items-center rounded-xl text-muted hover:text-ink"
                  aria-label={showPassword ? "Ocultar senha" : "Mostrar senha"}
                  aria-pressed={showPassword}
                >
                  {showPassword ? <EyeOff className="size-[18px]" /> : <Eye className="size-[18px]" />}
                </button>
              }
            />

            <button type="button" onClick={() => {
                setRecoverKey((k) => k + 1); // remonta o formulário com o e-mail atual
                setRecoverOpen(true);
              }} className="self-end text-[13px] font-semibold text-accent hover:underline">
              Esqueci meu acesso
            </button>

            <AnimatePresence>
              {formError && (
                <motion.p
                  role="alert"
                  initial={{ opacity: 0, y: -4 }}
                  animate={{ opacity: 1, y: 0 }}
                  exit={{ opacity: 0 }}
                  className="rounded-2xl bg-negative-soft px-4 py-3 text-sm text-negative"
                >
                  {formError}
                </motion.p>
              )}
            </AnimatePresence>

            <Button type="submit" size="lg" loading={loading} className="mt-2 w-full">
              {loading ? "Entrando" : "Entrar"}
            </Button>
          </form>

          <p className="mt-8 text-center text-[13px] leading-relaxed text-faint">
            Autenticação simulada, sem segurança real. Não use sua senha verdadeira de nenhum serviço.
          </p>
        </div>
      </main>

      <RecoverAccess key={recoverKey} open={recoverOpen} onClose={() => setRecoverOpen(false)} initialEmail={email} onSent={(to) => toast({ title: "Instruções enviadas (simulado)", description: `Nenhum e-mail real foi enviado para ${to}.` })} />

      <AnimatePresence>
        {entering && (
          <motion.div
            className="fixed inset-0 z-[90] grid place-items-center bg-bg"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 0.25 }}
            role="status"
            aria-label="Entrando na sua conta"
          >
            <div className="flex flex-col items-center gap-6">
              <VexaRing size={140} />
              <Logo mark={false} />
            </div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

function RecoverAccess({ open, onClose, initialEmail, onSent }: { open: boolean; onClose: () => void; initialEmail: string; onSent: (email: string) => void }) {
  const [email, setEmail] = useState(initialEmail);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const send = (e: FormEvent) => {
    e.preventDefault();
    if (!isEmail(email)) return setError("Digite um e-mail válido.");
    setLoading(true);
    setTimeout(() => {
      setLoading(false);
      onClose();
      onSent(email);
    }, 900);
  };

  return (
    <Modal open={open} onClose={onClose} title="Recuperar acesso" description="Enviaremos as instruções para o seu e-mail cadastrado.">
      <form onSubmit={send} noValidate className="flex flex-col gap-5 pt-2">
        <Field label="E-mail" type="email" autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} error={error} />
        <Button type="submit" loading={loading} className="w-full">
          Enviar instruções
        </Button>
      </form>
    </Modal>
  );
}
