"use client";

import { categoryLabel, methodLabel } from "@/data/mock";
import { formatDateTime } from "@/lib/format";
import type { Transaction } from "@/types/bank";
import { Modal } from "@/components/ui/modal";
import { ReceiptView } from "@/components/operations/receipt-view";

/** Detalhe de uma movimentação, apresentado como comprovante. */
export function TransactionDetail({ tx, onClose }: { tx: Transaction | null; onClose: () => void }) {
  return (
    <Modal open={!!tx} onClose={onClose} title="Detalhes da movimentação">
      {tx && (
        <ReceiptView
          doneLabel="Fechar"
          onDone={onClose}
          receipt={{
            title: tx.direction === "entrada" ? "Entrada" : "Saída",
            amount: tx.amount,
            direction: tx.direction,
            date: tx.date,
            authCode: tx.authCode,
            lines: [
              { label: "Descrição", value: tx.title },
              ...(tx.counterparty ? [{ label: tx.direction === "entrada" ? "De" : "Para", value: tx.counterparty }] : []),
              { label: "Categoria", value: categoryLabel[tx.category] },
              { label: "Forma", value: methodLabel[tx.method] },
              { label: "Data", value: formatDateTime(tx.date) },
              ...(tx.description ? [{ label: "Mensagem", value: tx.description }] : []),
            ],
          }}
        />
      )}
    </Modal>
  );
}
