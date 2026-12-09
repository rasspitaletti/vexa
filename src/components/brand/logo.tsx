import { useId } from "react";
import { cn } from "@/lib/cn";

/** Marca VEXA: anel em órbita inclinada (eco do splash das referências). */
export function VexaMark({ className }: { className?: string }) {
  const id = useId();
  return (
    <svg viewBox="0 0 32 32" className={cn("size-7", className)} aria-hidden>
      <defs>
        <linearGradient id={`${id}-g`} x1="0" y1="1" x2="1" y2="0">
          <stop offset="0" stopColor="currentColor" stopOpacity="0.35" />
          <stop offset="0.6" stopColor="currentColor" stopOpacity="0.8" />
          <stop offset="1" stopColor="currentColor" />
        </linearGradient>
      </defs>
      <ellipse cx="16" cy="16" rx="12.5" ry="7.2" transform="rotate(-24 16 16)" fill="none" stroke={`url(#${id}-g)`} strokeWidth="3" />
      <circle cx="25.6" cy="9.4" r="2.3" fill="currentColor" />
    </svg>
  );
}

export function Logo({ className, mark = true }: { className?: string; mark?: boolean }) {
  return (
    <span className={cn("inline-flex items-center gap-2 text-ink", className)} aria-label="VEXA">
      {mark && <VexaMark />}
      <span className="font-display text-[19px] font-semibold tracking-[0.22em]" aria-hidden>
        VEXA
      </span>
    </span>
  );
}

/** Anel luminoso animado — splash e estados de processamento. */
export function VexaRing({ size = 120, className }: { size?: number; className?: string }) {
  const id = useId();
  return (
    <div className={cn("relative text-ink", className)} style={{ width: size, height: size }} aria-hidden>
      <svg viewBox="0 0 120 120" className="absolute inset-0 animate-[spin_2.4s_linear_infinite]">
        <defs>
          <linearGradient id={`${id}-r`} x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="currentColor" />
            <stop offset="0.5" stopColor="currentColor" stopOpacity="0.6" />
            <stop offset="1" stopColor="currentColor" stopOpacity="0.08" />
          </linearGradient>
        </defs>
        <ellipse cx="60" cy="60" rx="40" ry="26" transform="rotate(-18 60 60)" fill="none" stroke={`url(#${id}-r)`} strokeWidth="5" strokeLinecap="round" />
      </svg>
      <svg viewBox="0 0 120 120" className="absolute inset-0">
        <path d="M92 30 L94 38 L102 40 L94 42 L92 50 L90 42 L82 40 L90 38 Z" fill="currentColor" className="animate-pulse" />
      </svg>
    </div>
  );
}

export function DemoBadge({ className }: { className?: string }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 rounded-full border border-warning/30 bg-warning/10 px-2.5 py-1 text-[11px] font-semibold tracking-wide text-warning uppercase",
        className,
      )}
    >
      <span className="size-1.5 rounded-full bg-warning" aria-hidden />
      Demo
    </span>
  );
}
