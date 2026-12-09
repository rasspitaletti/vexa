"use client";

import { motion, useMotionTemplate, useMotionValue, useReducedMotion, useSpring, useTransform } from "motion/react";
import { Lock } from "lucide-react";
import type { CSSProperties, PointerEvent } from "react";
import { VexaMark } from "@/components/brand/logo";
import { cn } from "@/lib/cn";
import type { Card, CardSecrets, CardVariant } from "@/types/bank";

/** Metal escovado: linhas finas horizontais + reflexo diagonal discreto sobre a base. */
const brushed = "repeating-linear-gradient(0deg, rgb(255 255 255 / .028) 0 1px, transparent 1px 2px)";
const materials: Record<CardVariant, { surface: CSSProperties; ink: string; sub: string }> = {
  obsidian: {
    surface: {
      background: `${brushed}, linear-gradient(118deg, transparent 30%, rgb(255 255 255 / .07) 46%, transparent 60%), linear-gradient(150deg, #26262b 0%, #121214 48%, #050506 100%)`,
    },
    ink: "#e6e6ea",
    sub: "#9d9da6",
  },
  graphite: {
    surface: {
      background: `${brushed}, linear-gradient(118deg, transparent 28%, rgb(255 255 255 / .1) 46%, transparent 62%), linear-gradient(150deg, #56565e 0%, #3a3a41 45%, #222226 100%)`,
    },
    ink: "#f1f1f4",
    sub: "#c2c2ca",
  },
  silver: {
    surface: {
      background: `repeating-linear-gradient(0deg, rgb(0 0 0 / .035) 0 1px, transparent 1px 2px), linear-gradient(118deg, transparent 26%, rgb(255 255 255 / .55) 44%, transparent 60%), linear-gradient(150deg, #e9e9ec 0%, #bdbdc4 48%, #9a9aa2 100%)`,
    },
    ink: "#18181b",
    sub: "#4a4a52",
  },
};

function Contactless({ className }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" aria-hidden>
      <path d="M8.5 8.5a5 5 0 0 1 0 7" />
      <path d="M12 6a8.5 8.5 0 0 1 0 12" />
      <path d="M15.5 3.5a12 12 0 0 1 0 17" />
    </svg>
  );
}

function Chip() {
  return (
    <div
      className="relative h-[9.4cqw] w-[12.4cqw] overflow-hidden rounded-[1.8cqw] shadow-[inset_0_0_0_1px_rgb(0_0_0/0.3)]"
      style={{ background: "linear-gradient(135deg, #e9e9ee 0%, #a8a8b0 45%, #dcdce2 70%, #8a8a92 100%)" }}
      aria-hidden
    >
      <svg viewBox="0 0 40 30" className="absolute inset-0 size-full opacity-60" preserveAspectRatio="none">
        <path d="M0 10h13M0 20h13M27 10h13M27 20h13M13 0v30M27 0v30M13 15h14" stroke="#3a3a40" strokeWidth="1" fill="none" />
      </svg>
    </div>
  );
}

interface BankCardProps {
  card: Card;
  flipped?: boolean;
  interactive?: boolean;
  /** Dados fictícios completos — quando presentes, aparecem no lugar da máscara. */
  secrets?: CardSecrets | null;
  className?: string;
}

export function BankCard({ card, flipped = false, interactive = true, secrets, className }: BankCardProps) {
  const reduce = useReducedMotion();
  const tiltable = interactive && !reduce;
  const px = useMotionValue(0.5);
  const py = useMotionValue(0.5);
  const springCfg = { stiffness: 170, damping: 20, mass: 0.6 };
  const rotateY = useSpring(useTransform(px, [0, 1], [-8, 8]), springCfg);
  const rotateX = useSpring(useTransform(py, [0, 1], [7, -7]), springCfg);
  const glareX = useTransform(px, [0, 1], [0, 100]);
  const glareY = useTransform(py, [0, 1], [0, 100]);
  const glare = useMotionTemplate`radial-gradient(70% 90% at ${glareX}% ${glareY}%, rgb(255 255 255 / .16), transparent 60%)`;

  // Inclinação só com mouse: no toque, o gesto pertence à rolagem e à troca de cartões.
  const onMove = (e: PointerEvent<HTMLDivElement>) => {
    if (!tiltable || e.pointerType !== "mouse") return;
    const r = e.currentTarget.getBoundingClientRect();
    px.set((e.clientX - r.left) / r.width);
    py.set((e.clientY - r.top) / r.height);
  };
  const onLeave = () => {
    px.set(0.5);
    py.set(0.5);
  };

  const m = materials[card.variant];
  const face =
    "absolute inset-0 overflow-hidden rounded-[5cqw] [backface-visibility:hidden] shadow-[inset_0_0_0_1px_rgb(255_255_255/0.1),inset_0_1px_0_rgb(255_255_255/0.22)]";
  const number = secrets ? secrets.number : `•••• ${card.last4}`;

  return (
    <div className={cn("@container w-full [perspective:1400px]", className)} onPointerMove={onMove} onPointerLeave={onLeave}>
      <motion.div style={tiltable ? { rotateX, rotateY } : undefined} className="relative aspect-[1.586] w-full [transform-style:preserve-3d]">
        <motion.div
          className="absolute inset-0 rounded-[5cqw] shadow-[0_28px_50px_-26px_rgb(0_0_0/0.8),0_8px_16px_-10px_rgb(0_0_0/0.45)] [transform-style:preserve-3d]"
          animate={{ rotateY: flipped ? 180 : 0 }}
          transition={reduce ? { duration: 0 } : { type: "spring", duration: 0.75, bounce: 0.12 }}
        >
          {/* Frente */}
          <div className={face} style={{ ...m.surface, color: m.ink }}>
            <div className="noise absolute inset-0 opacity-[0.1] mix-blend-overlay" aria-hidden />
            {tiltable && <motion.div className="absolute inset-0" style={{ background: glare }} aria-hidden />}

            <div className="relative flex h-full flex-col justify-between p-[6.4cqw]">
              <div className="flex items-start justify-between">
                <span className="flex items-center gap-[1.6cqw]">
                  <VexaMark className="size-[6.2cqw]" />
                  <span className="font-display text-[5.2cqw] font-semibold tracking-[0.24em]">VEXA</span>
                </span>
                <span className="flex items-center gap-[2cqw] text-[3cqw] font-semibold tracking-[0.06em]" style={{ color: m.sub }}>
                  {card.format === "Virtual" ? "VIRTUAL" : card.label.toUpperCase()}
                  <Contactless className="size-[5.4cqw]" />
                </span>
              </div>

              <Chip />

              <div className="flex items-end justify-between gap-[3cqw]">
                <div className="min-w-0">
                  <p
                    className="tnum font-display text-[4.8cqw] font-medium tracking-[0.1em] whitespace-nowrap"
                    aria-label={secrets ? `Número fictício ${secrets.number}` : `Final ${card.last4}`}
                  >
                    {number}
                  </p>
                  <p className="mt-[1.8cqw] flex gap-[4cqw] text-[2.9cqw] font-semibold tracking-[0.1em] uppercase" style={{ color: m.sub }}>
                    <span className="truncate">{card.holder}</span>
                    <span className="tnum shrink-0">{card.expiry}</span>
                  </p>
                </div>
                <span className="shrink-0 text-right text-[2.9cqw] leading-tight font-semibold" style={{ color: m.sub }}>
                  {card.kind}
                  <br />
                  {card.format}
                </span>
              </div>
            </div>

            {card.locked && (
              <div className="absolute inset-0 grid place-items-center bg-black/45 backdrop-blur-[2px]">
                <span className="flex items-center gap-[2cqw] rounded-full bg-black/60 px-[4cqw] py-[1.8cqw] text-[3.6cqw] font-semibold text-white">
                  <Lock className="size-[4cqw]" aria-hidden /> Bloqueado
                </span>
              </div>
            )}
          </div>

          {/* Verso */}
          <div className={cn(face, "[transform:rotateY(180deg)]")} style={{ ...m.surface, color: m.ink }}>
            <div className="noise absolute inset-0 opacity-[0.1] mix-blend-overlay" aria-hidden />
            <div className="absolute inset-x-0 top-[11%] h-[19%] bg-[#070708]" aria-hidden />
            <div className="absolute inset-x-[6.4cqw] top-[40%] flex items-center gap-[3cqw]">
              <div className="h-[10cqw] flex-1 rounded-[1cqw] bg-[repeating-linear-gradient(-45deg,#ededf0_0_4px,#dddde2_4px_8px)]" />
              <div className="tnum rounded-[1cqw] bg-white px-[3cqw] py-[2cqw] text-[3.6cqw] font-semibold text-[#18181b]">
                CVV {secrets ? secrets.cvv : "•••"}
              </div>
            </div>
            <div className="absolute inset-x-[6.4cqw] bottom-[6.4cqw] flex items-end justify-between gap-[4cqw]">
              <div className="min-w-0">
                <p className="tnum font-display text-[4cqw] tracking-[0.12em]">{secrets ? secrets.number : `•••• •••• •••• ${card.last4}`}</p>
                <p className="mt-[1.5cqw] text-[2.6cqw] leading-snug" style={{ color: m.sub }}>
                  Cartão fictício para demonstração. Sem validade comercial.
                </p>
              </div>
              <VexaMark className="size-[8cqw] shrink-0" />
            </div>
          </div>
        </motion.div>
      </motion.div>
    </div>
  );
}
