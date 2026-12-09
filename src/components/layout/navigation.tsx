"use client";

import { motion } from "motion/react";
import { LogOut } from "lucide-react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { DemoBadge, Logo, VexaMark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import { useBank } from "@/store/bank-store";
import { navItems } from "./nav-items";

const isActive = (pathname: string, href: string) => pathname === href || pathname.startsWith(`${href}/`);

/** Trilho de ícones no tablet, barra lateral completa no desktop. */
export function Sidebar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, signOut } = useBank();

  return (
    <aside className="sticky top-0 hidden h-dvh w-[84px] shrink-0 flex-col border-r border-line bg-surface/60 px-3 py-6 md:flex lg:w-[264px] lg:px-5">
      <Link href="/inicio" className="flex h-10 items-center justify-center lg:justify-start lg:px-2" aria-label="VEXA — início">
        <VexaMark className="size-8 lg:hidden" />
        <Logo className="hidden lg:inline-flex" />
      </Link>

      <nav aria-label="Principal" className="mt-10 flex flex-col gap-1">
        {navItems.map(({ href, label, icon: Icon }) => {
          const active = isActive(pathname, href);
          return (
            <Link
              key={href}
              href={href}
              aria-current={active ? "page" : undefined}
              title={label}
              className={cn(
                "press relative flex h-12 items-center justify-center gap-3 rounded-2xl text-[15px] font-semibold lg:justify-start lg:px-4",
                active ? "text-ink" : "text-muted hover:bg-surface-2 hover:text-ink",
              )}
            >
              {active && (
                <motion.span
                  layoutId="sidebar-active"
                  className="absolute inset-0 rounded-2xl border border-line bg-surface-2"
                  transition={{ type: "spring", duration: 0.4, bounce: 0.12 }}
                />
              )}
              <Icon className="relative size-5" aria-hidden />
              <span className="relative hidden lg:inline">{label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="mt-auto flex flex-col gap-4">
        <div className="hidden rounded-2xl border border-line bg-surface-2 p-4 lg:block">
          <DemoBadge />
          <p className="mt-2.5 text-[13px] leading-relaxed text-muted">
            Ambiente demonstrativo. Saldos, cartões e operações são fictícios.
          </p>
        </div>
        {user && (
          <div className="flex items-center justify-center gap-3 lg:justify-start lg:px-1">
            <Link href="/perfil" className="press grid size-10 shrink-0 place-items-center rounded-full bg-surface-3 text-sm font-bold text-accent" aria-label="Perfil">
              {user.initials}
            </Link>
            <div className="hidden min-w-0 flex-1 lg:block">
              <p className="truncate text-sm font-semibold text-ink">{user.name}</p>
              <p className="truncate text-[12px] text-muted">{user.email}</p>
            </div>
            <button
              type="button"
              onClick={() => {
                signOut();
                router.replace("/login");
              }}
              className="press hidden size-9 place-items-center rounded-xl text-muted hover:bg-surface-2 hover:text-ink lg:grid"
              aria-label="Sair da demonstração"
              title="Sair"
            >
              <LogOut className="size-[18px]" />
            </button>
          </div>
        )}
      </div>
    </aside>
  );
}

/** Barra inferior flutuante em pílula, inspirada nas referências. */
export function BottomNav() {
  const pathname = usePathname();
  return (
    <nav aria-label="Principal" className="fixed inset-x-0 bottom-0 z-40 border-t border-line bg-bg pb-[env(safe-area-inset-bottom)] md:hidden">
      <div className="mx-auto flex max-w-lg">
        {navItems
          .filter((i) => i.mobile)
          .map(({ href, label, icon: Icon }) => {
            const active = isActive(pathname, href);
            return (
              <Link
                key={href}
                href={href}
                aria-current={active ? "page" : undefined}
                className={cn(
                  "press relative flex h-[60px] flex-1 flex-col items-center justify-center gap-1 transition-colors",
                  active ? "text-ink" : "text-faint hover:text-muted",
                )}
              >
                {active && (
                  <motion.span
                    layoutId="bottom-active"
                    className="absolute top-0 h-[2px] w-8 rounded-full bg-ink"
                    transition={{ type: "spring", duration: 0.35, bounce: 0.1 }}
                  />
                )}
                <Icon className="size-[21px]" strokeWidth={active ? 2.2 : 1.8} aria-hidden />
                <span className="text-[11px] font-semibold">{label}</span>
              </Link>
            );
          })}
      </div>
    </nav>
  );
}
