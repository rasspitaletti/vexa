import { Barcode, CreditCard, House, ReceiptText, UserRound, Zap, type LucideIcon } from "lucide-react";

export interface NavItem {
  href: string;
  label: string;
  icon: LucideIcon;
  mobile: boolean;
}

export const navItems: NavItem[] = [
  { href: "/inicio", label: "Início", icon: House, mobile: true },
  { href: "/cartoes", label: "Cartões", icon: CreditCard, mobile: true },
  { href: "/pix", label: "Pix", icon: Zap, mobile: true },
  { href: "/extrato", label: "Extrato", icon: ReceiptText, mobile: true },
  { href: "/pagamentos", label: "Pagamentos", icon: Barcode, mobile: false },
  { href: "/perfil", label: "Perfil", icon: UserRound, mobile: true },
];
