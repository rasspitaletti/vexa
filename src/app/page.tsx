import { ArrowRight, CreditCard, Fingerprint, Landmark, ShieldCheck, TrendingUp, Zap } from "lucide-react";
import Link from "next/link";
import { DemoBadge, Logo } from "@/components/brand/logo";
import { HeroCards, Reveal } from "@/components/landing/hero-visual";
import { buttonClass } from "@/components/ui/button";

// Condições ilustrativas de um banco digital. Nada aqui é oferta real.
const features = [
  {
    icon: Landmark,
    title: "Conta digital completa",
    body: "Agência e conta próprias, TED, boletos, débito automático e extrato detalhado, sem tarifa de manutenção.",
  },
  {
    icon: TrendingUp,
    title: "Saldo que rende",
    body: "O dinheiro parado na conta rende automaticamente todo dia útil, com resgate a qualquer momento.",
  },
  {
    icon: CreditCard,
    title: "Cartão de crédito sem anuidade",
    body: "Limite ajustável no app, fatura em tempo real, cartão virtual para compras online e bloqueio em um toque.",
  },
  {
    icon: Zap,
    title: "Pix e pagamentos",
    body: "Pix com chaves, QR Code e agendamento, pagamento de contas e transferências com comprovante na hora.",
  },
  {
    icon: Fingerprint,
    title: "Segurança em camadas",
    body: "Login por biometria, limites noturnos de Pix, alertas de cada compra e controle de uso internacional.",
  },
  {
    icon: ShieldCheck,
    title: "Atendimento 24 horas",
    body: "Suporte humano no app a qualquer hora, contestação de compras e acompanhamento de cada solicitação.",
  },
];

const stats = [
  { value: "100% do CDI", label: "rendimento da conta" },
  { value: "R$ 0", label: "de anuidade no cartão" },
  { value: "24h", label: "Pix e atendimento" },
];

export default function LandingPage() {
  return (
    <div className="relative overflow-x-clip">
      <div className="spotlight pointer-events-none absolute inset-x-0 top-0 h-[780px]" aria-hidden />

      <header className="relative z-10 mx-auto flex max-w-[1180px] items-center justify-between px-5 pt-[max(1.25rem,env(safe-area-inset-top))] sm:px-8">
        <Logo />
        <nav className="flex items-center gap-2" aria-label="Acesso">
          <a href="#conheca" className="hidden h-10 items-center rounded-xl px-4 text-sm font-semibold text-muted hover:text-ink sm:flex">
            Conheça
          </a>
          <Link href="/login" className={buttonClass("secondary", "sm")}>
            Entrar
          </Link>
        </nav>
      </header>

      <main>
        <section className="relative mx-auto grid max-w-[1180px] items-center gap-14 px-5 pt-14 pb-20 sm:px-8 md:pt-20 lg:grid-cols-[1.2fr_1fr] lg:gap-10 lg:pt-24 lg:pb-32">
          <Reveal onMount>
            <DemoBadge />
            <h1 className="mt-6 font-display text-[38px] leading-[1.04] font-semibold tracking-[-0.03em] text-balance text-ink sm:text-[56px] lg:text-[64px]">
              Seu dinheiro em
              <br />
              outra órbita.
            </h1>
            <p className="mt-6 max-w-[460px] text-[17px] leading-relaxed text-muted">
              O VEXA reúne conta, cartão e Pix numa experiência silenciosa e precisa. Menos ruído, mais controle.
            </p>
            <div className="mt-9 flex flex-col gap-3 sm:flex-row">
              <Link href="/login" className={buttonClass("primary", "lg")}>
                Entrar na conta demo <ArrowRight className="size-4" aria-hidden />
              </Link>
              <a href="#conheca" className={buttonClass("secondary", "lg")}>
                Conhecer o VEXA
              </a>
            </div>
          </Reveal>
          <div className="px-4 pt-10 sm:px-10 lg:px-0 lg:pt-0">
            <HeroCards />
          </div>
        </section>

        <section className="relative border-y border-line bg-surface/50">
          <dl className="mx-auto grid max-w-[1180px] grid-cols-3 divide-x divide-line px-2 sm:px-8">
            {stats.map((s) => (
              <div key={s.label} className="px-3 py-7 text-center sm:py-9">
                <dt className="sr-only">{s.label}</dt>
                <dd className="font-display text-[22px] font-semibold text-ink sm:text-[32px]">{s.value}</dd>
                <dd className="mt-1 text-[12px] text-muted sm:text-sm">{s.label}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section id="conheca" className="mx-auto max-w-[1180px] scroll-mt-10 px-5 py-20 sm:px-8 md:py-28">
          <Reveal>
            <h2 className="max-w-[620px] font-display text-[32px] leading-[1.1] font-semibold tracking-[-0.02em] text-ink sm:text-[44px]">
              Tudo o que um banco precisa. Nada que atrapalhe.
            </h2>
          </Reveal>
          <div className="mt-12 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
            {features.map(({ icon: Icon, title, body }, i) => (
              <Reveal key={title} delay={i * 0.06} className="surface rounded-[28px] p-7">
                <span className="grid size-12 place-items-center rounded-full bg-surface-2 text-ink">
                  <Icon className="size-[22px]" aria-hidden />
                </span>
                <h3 className="mt-6 font-display text-lg font-semibold text-ink">{title}</h3>
                <p className="mt-2 text-[15px] leading-relaxed text-muted">{body}</p>
              </Reveal>
            ))}
          </div>

          <Reveal className="relative mt-16 overflow-hidden rounded-[32px] bg-surface-2 px-7 py-12 text-center sm:px-12 md:py-16">
            <div className="relative">
              <ShieldCheck className="mx-auto size-8" aria-hidden />
              <h2 className="mx-auto mt-5 max-w-[560px] font-display text-[28px] leading-tight font-semibold sm:text-[36px]">
                Experimente o VEXA sem cadastro.
              </h2>
              <p className="mx-auto mt-3 max-w-[480px] text-muted">
                Use qualquer e-mail e uma senha com 6 caracteres. Tudo acontece em ambiente simulado.
              </p>
              <Link href="/login" className={buttonClass("primary", "lg", "mt-8")}>
                Abrir conta demo <ArrowRight className="size-4" aria-hidden />
              </Link>
            </div>
          </Reveal>
        </section>
      </main>

      <footer className="border-t border-line">
        <div className="mx-auto flex max-w-[1180px] flex-col gap-4 px-5 py-10 sm:px-8 md:flex-row md:items-center md:justify-between">
          <Logo />
          <p className="max-w-[560px] text-[13px] leading-relaxed text-muted">
            VEXA é um projeto fictício de portfólio. Não é instituição financeira, não oferece produtos reais e não movimenta valores.
          </p>
        </div>
      </footer>
    </div>
  );
}
