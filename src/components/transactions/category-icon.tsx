import {
  ArrowLeftRight,
  BookOpen,
  Briefcase,
  Bus,
  Clapperboard,
  Coffee,
  HeartPulse,
  Home,
  Receipt,
  Repeat,
  ShoppingBag,
  ShoppingCart,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { cn } from "@/lib/cn";
import type { Category, Direction } from "@/types/bank";

const icons: Record<Category, LucideIcon> = {
  alimentacao: Coffee,
  mercado: ShoppingCart,
  transporte: Bus,
  moradia: Home,
  contas: Receipt,
  lazer: Clapperboard,
  saude: HeartPulse,
  compras: ShoppingBag,
  assinaturas: Repeat,
  educacao: BookOpen,
  salario: Briefcase,
  transferencia: ArrowLeftRight,
  investimentos: TrendingUp,
};

export function CategoryIcon({ category, direction, className }: { category: Category; direction?: Direction; className?: string }) {
  const Icon = icons[category];
  return (
    <span
      className={cn(
        "grid size-10 shrink-0 place-items-center rounded-full",
        direction === "entrada" ? "bg-surface-2 text-positive" : "bg-surface-2 text-muted",
        className,
      )}
      aria-hidden
    >
      <Icon className="size-[18px]" strokeWidth={2} />
    </span>
  );
}
