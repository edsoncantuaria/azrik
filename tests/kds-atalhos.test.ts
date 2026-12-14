import { describe, expect, it } from "vitest";
import { kdsShortcutById, nextKdsStatus, orderedKdsTickets } from "../src/shared/kds.js";

const at = (min: number) => new Date(Date.UTC(2026, 11, 14, 12, min)).toISOString();

describe("KDS: atalhos e ordem da passagem", () => {
  it("avança novo → preparando → pronto → entregue e para no fim", () => {
    expect(nextKdsStatus("novo")).toBe("preparando");
    expect(nextKdsStatus("preparando")).toBe("pronto");
    expect(nextKdsStatus("pronto")).toBe("entregue");
    expect(nextKdsStatus("entregue")).toBeNull();
    expect(nextKdsStatus("cancelado")).toBeNull();
  });

  it("ordena por coluna e pelo pedido mais antigo, ignorando encerrados", () => {
    const orders = [
      { id: 3, status: "pronto" as const, createdAt: at(1) },
      { id: 2, status: "novo" as const, createdAt: at(5) },
      { id: 1, status: "novo" as const, createdAt: at(2) },
      { id: 4, status: "entregue" as const, createdAt: at(0) },
      { id: 5, status: "preparando" as const, createdAt: at(3) },
    ];
    expect(orderedKdsTickets(orders).map((o) => o.id)).toEqual([1, 2, 5, 3]);
  });

  it("atribui teclas 1–9 só às nove primeiras comandas", () => {
    const orders = Array.from({ length: 12 }, (_, i) => ({
      id: i + 1,
      status: "novo" as const,
      createdAt: at(i),
    }));
    const map = kdsShortcutById(orders);
    expect(map.size).toBe(9);
    expect(map.get(1)).toBe(1);
    expect(map.get(9)).toBe(9);
    expect(map.has(10)).toBe(false);
  });
});
