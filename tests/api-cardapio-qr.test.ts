import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { cleanupTestApp, cookieHeader, makeTestApp } from "./helpers.js";

describe("cardápio QR da casa (retirada)", () => {
  let ctx: Awaited<ReturnType<typeof makeTestApp>>;
  let app: FastifyInstance;
  let cookie: string;
  let itemId: number;

  beforeEach(async () => {
    ctx = await makeTestApp({ orderCooldownSeconds: 0 });
    app = ctx.app;
    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        name: "Dona Teste",
        email: "casa@teste.local",
        password: "senha-teste-123",
        establishmentName: "Casa Teste",
        city: "São Paulo",
      },
    });
    expect(reg.statusCode).toBe(201);
    cookie = cookieHeader(reg.headers["set-cookie"]);
    const patch = await app.inject({
      method: "PATCH",
      url: "/api/establishment",
      headers: { cookie },
      payload: {
        name: "Casa Teste",
        slug: "casa-teste",
        city: "São Paulo",
        whatsapp: "11999990000",
        isOpen: true,
        serviceFeePercent: 0,
        kdsAttentionMin: 10,
        kdsLateMin: 20,
      },
    });
    expect(patch.statusCode).toBe(200);
    const cat = await app.inject({
      method: "POST",
      url: "/api/categories",
      headers: { cookie },
      payload: { name: "Pratos" },
    });
    const categoryId = cat.json().category.id as number;
    const item = await app.inject({
      method: "POST",
      url: `/api/categories/${categoryId}/items`,
      headers: { cookie },
      payload: {
        categoryId,
        name: "Arroz de forno",
        description: "Assado na hora",
        priceCents: 3200,
        tags: ["vegetariano"],
        available: true,
      },
    });
    expect(item.statusCode).toBe(201);
    itemId = item.json().item.id as number;
  });

  afterEach(async () => {
    await cleanupTestApp(ctx);
  });

  it("recusa retirada sem nome", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/orders",
      payload: { items: [{ menuItemId: itemId, quantity: 1, selectedOptionIds: [] }] },
    });
    expect(res.statusCode).toBe(400);
    expect(res.json().error).toBe("customer_name_required");
  });

  it("cria pedido de retirada com nome e expõe WhatsApp no acompanhamento", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/orders",
      payload: {
        customerName: "Marina",
        items: [{ menuItemId: itemId, quantity: 2, selectedOptionIds: [] }],
      },
    });
    expect(res.statusCode).toBe(201);
    const order = res.json().order;
    expect(order.origin).toBe("retirada");
    expect(order.tableName).toBeNull();
    expect(order.customerName).toBe("Marina");
    expect(order.totalCents).toBe(6400);

    const track = await app.inject({
      method: "GET",
      url: `/api/public/orders/${order.publicToken}`,
    });
    expect(track.statusCode).toBe(200);
    expect(track.json().establishment.whatsapp).toBe("11999990000");
    expect(track.json().order.origin).toBe("retirada");
  });

  it("QR da casa exige sessão e devolve SVG do cardápio geral", async () => {
    const anon = await app.inject({ method: "GET", url: "/api/establishment/qr.svg" });
    expect(anon.statusCode).toBe(401);

    const res = await app.inject({
      method: "GET",
      url: "/api/establishment/qr.svg",
      headers: { cookie },
    });
    expect(res.statusCode).toBe(200);
    expect(res.headers["content-type"]).toContain("image/svg+xml");
    expect(res.body).toContain("<svg");
  });
});
