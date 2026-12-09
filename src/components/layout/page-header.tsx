"use client";

import { ChevronLeft } from "lucide-react";
import Link from "next/link";
import type { ReactNode } from "react";
import { DemoBadge } from "@/components/brand/logo";
import { NotificationsButton } from "./notifications";

export function PageHeader({ title, subtitle, back, actions }: { title: string; subtitle?: string; back?: string; actions?: ReactNode }) {
  return (
    <header className="flex items-start justify-between gap-4 pt-[max(1rem,env(safe-area-inset-top))] pb-6 md:pt-8">
      <div className="flex min-w-0 items-center gap-2">
        {back && (
          <Link href={back} className="press -ml-2 grid size-10 shrink-0 place-items-center rounded-full text-muted hover:bg-surface-2 hover:text-ink md:hidden" aria-label="Voltar">
            <ChevronLeft className="size-6" />
          </Link>
        )}
        <div className="min-w-0">
          <h1 className="font-display text-[26px] font-semibold tracking-tight text-ink md:text-[30px]">{title}</h1>
          {subtitle && <p className="mt-1 text-sm text-muted">{subtitle}</p>}
        </div>
      </div>
      <div className="flex shrink-0 items-center gap-2">
        {actions}
        <DemoBadge className="hidden sm:inline-flex" />
        <NotificationsButton />
      </div>
    </header>
  );
}
