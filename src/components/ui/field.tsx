"use client";

import { useId, type InputHTMLAttributes, type ReactNode } from "react";
import { cn } from "@/lib/cn";
import { digitsToCents, formatBRL } from "@/lib/format";

interface FieldProps extends Omit<InputHTMLAttributes<HTMLInputElement>, "prefix"> {
  label: string;
  error?: string;
  hint?: string;
  trailing?: ReactNode;
  leading?: ReactNode;
}

export function Field({ label, error, hint, trailing, leading, className, id, ...props }: FieldProps) {
  const autoId = useId();
  const inputId = id ?? autoId;
  const describedBy = error ? `${inputId}-error` : hint ? `${inputId}-hint` : undefined;
  return (
    <div className={className}>
      <label htmlFor={inputId} className="mb-1.5 block text-[13px] font-medium text-muted">
        {label}
      </label>
      <div
        className={cn(
          "flex h-12 items-center gap-2 rounded-2xl border bg-surface-2 px-4 transition-[border-color,box-shadow] duration-150 focus-within:border-accent focus-within:shadow-[0_0_0_4px_var(--accent-soft)]",
          error ? "border-negative" : "border-line",
        )}
      >
        {leading}
        <input
          id={inputId}
          aria-invalid={error ? true : undefined}
          aria-describedby={describedBy}
          className="h-full min-w-0 flex-1 bg-transparent text-[15px] text-ink outline-none placeholder:text-faint"
          {...props}
        />
        {trailing}
      </div>
      {error ? (
        <p id={`${inputId}-error`} className="mt-1.5 text-[13px] text-negative">
          {error}
        </p>
      ) : hint ? (
        <p id={`${inputId}-hint`} className="mt-1.5 text-[13px] text-faint">
          {hint}
        </p>
      ) : null}
    </div>
  );
}

/** Campo de valor em reais: digita-se como no app do banco (os centavos preenchem da direita). */
export function MoneyField({
  value,
  onChange,
  label = "Valor",
  error,
  hint,
}: {
  value: number;
  onChange: (cents: number) => void;
  label?: string;
  error?: string;
  hint?: string;
}) {
  const id = useId();
  return (
    <div>
      <label htmlFor={id} className="mb-1.5 block text-[13px] font-medium text-muted">
        {label}
      </label>
      <input
        id={id}
        inputMode="numeric"
        autoComplete="off"
        value={formatBRL(value)}
        onChange={(e) => onChange(digitsToCents(e.target.value))}
        aria-invalid={error ? true : undefined}
        aria-describedby={error || hint ? `${id}-msg` : undefined}
        className={cn(
          "tnum w-full border-b-2 bg-transparent pb-2 font-display text-[34px] font-semibold tracking-tight text-ink outline-none transition-colors md:text-[40px]",
          error ? "border-negative" : "border-line focus:border-accent",
        )}
      />
      {(error || hint) && (
        <p id={`${id}-msg`} className={cn("mt-2 text-[13px]", error ? "text-negative" : "text-faint")}>
          {error ?? hint}
        </p>
      )}
    </div>
  );
}
