"use client";

import { useRouter } from "next/navigation";
import { useEffect, type ReactNode } from "react";
import { BottomNav, Sidebar } from "@/components/layout/navigation";
import { useBank } from "@/store/bank-store";

/**
 * Área logada: guarda de sessão simulada + navegação responsiva.
 * A página sempre renderiza (com skeletons enquanto os dados chegam), o que mantém
 * a navegação instantânea; sem sessão, redireciona para o login.
 */
export default function BankLayout({ children }: { children: ReactNode }) {
  const { status } = useBank();
  const router = useRouter();

  useEffect(() => {
    if (status === "signed-out") router.replace("/login");
  }, [status, router]);

  return (
    <div className="flex min-h-dvh">
      <Sidebar />
      <main className="min-w-0 flex-1 px-4 pb-32 sm:px-6 md:px-8 md:pb-12 lg:px-10">
        <div className="mx-auto w-full max-w-[1180px]">{children}</div>
      </main>
      <BottomNav />
    </div>
  );
}
