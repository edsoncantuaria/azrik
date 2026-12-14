import type { OrderStatus } from "./types.js";

export interface KdsTicketLike {
  id: number;
  status: OrderStatus;
  createdAt: string;
}

const COLUMN_ORDER: OrderStatus[] = ["novo", "preparando", "pronto"];

/** Próximo status ao avançar uma comanda na passagem; null quando não avança. */
export function nextKdsStatus(status: OrderStatus): OrderStatus | null {
  if (status === "novo") return "preparando";
  if (status === "preparando") return "pronto";
  if (status === "pronto") return "entregue";
  return null;
}

/**
 * Ordem dos atalhos de teclado: coluna da passagem (novos, preparando,
 * prontos) e, dentro da coluna, o pedido mais antigo primeiro.
 */
export function orderedKdsTickets<T extends KdsTicketLike>(orders: T[]): T[] {
  return orders
    .filter((o) => COLUMN_ORDER.includes(o.status))
    .slice()
    .sort((a, b) => {
      const col = COLUMN_ORDER.indexOf(a.status) - COLUMN_ORDER.indexOf(b.status);
      if (col !== 0) return col;
      const time = new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime();
      return time !== 0 ? time : a.id - b.id;
    });
}

/** Tecla 1–9 de cada comanda visível (as demais ficam só no clique/toque). */
export function kdsShortcutById<T extends KdsTicketLike>(orders: T[]): Map<number, number> {
  const map = new Map<number, number>();
  orderedKdsTickets(orders)
    .slice(0, 9)
    .forEach((order, idx) => map.set(order.id, idx + 1));
  return map;
}
