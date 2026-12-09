"use client";

import { MotionConfig } from "motion/react";
import type { ReactNode } from "react";
import { BankProvider } from "@/store/bank-store";
import { ToastProvider } from "@/store/toast-store";

export function Providers({ children }: { children: ReactNode }) {
  return (
    <MotionConfig reducedMotion="user">
      <BankProvider>
        <ToastProvider>{children}</ToastProvider>
      </BankProvider>
    </MotionConfig>
  );
}
