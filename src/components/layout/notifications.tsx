"use client";

import { Bell, BellOff } from "lucide-react";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Modal } from "@/components/ui/modal";
import { cn } from "@/lib/cn";
import { formatDayLabel, formatTime } from "@/lib/format";
import { useBank } from "@/store/bank-store";

export function NotificationsButton({ className }: { className?: string }) {
  const { data, markNotificationsRead } = useBank();
  const [open, setOpen] = useState(false);
  const list = data?.notifications ?? [];
  const unread = list.filter((n) => !n.read).length;

  return (
    <>
      <button
        type="button"
        onClick={() => setOpen(true)}
        aria-label={unread ? `Notificações, ${unread} não lidas` : "Notificações"}
        className={cn("press relative grid size-11 place-items-center rounded-full border border-line bg-surface/70 text-ink hover:border-line-strong", className)}
      >
        <Bell className="size-5" aria-hidden />
        {unread > 0 && <span className="absolute top-2.5 right-2.5 size-2 rounded-full bg-accent ring-2 ring-surface" aria-hidden />}
      </button>
      <Modal open={open} onClose={() => setOpen(false)} title="Notificações" description={unread ? `${unread} não lidas` : "Tudo em dia"}>
        {list.length === 0 ? (
          <div className="flex flex-col items-center py-10 text-center text-muted">
            <BellOff className="size-8" aria-hidden />
            <p className="mt-3 text-sm">Nenhuma notificação por aqui.</p>
          </div>
        ) : (
          <ul className="divide-y divide-line">
            {list.slice(0, 12).map((n) => (
              <li key={n.id} className="flex gap-3 py-3.5">
                <span className={cn("mt-1.5 size-2 shrink-0 rounded-full", n.read ? "bg-transparent" : "bg-accent")} aria-hidden />
                <div className="min-w-0 flex-1">
                  <div className="flex items-baseline justify-between gap-3">
                    <p className="truncate text-[15px] font-semibold text-ink">{n.title}</p>
                    <span className="shrink-0 text-[12px] text-faint">
                      {formatDayLabel(n.date)}, {formatTime(n.date)}
                    </span>
                  </div>
                  <p className="mt-0.5 text-sm text-muted">{n.body}</p>
                </div>
              </li>
            ))}
          </ul>
        )}
        {unread > 0 && (
          <Button variant="secondary" className="mt-4 w-full" onClick={markNotificationsRead}>
            Marcar todas como lidas
          </Button>
        )}
      </Modal>
    </>
  );
}
