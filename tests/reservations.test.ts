import { afterEach, beforeEach, describe, expect, it } from "vitest";
import type { FastifyInstance } from "fastify";
import { cleanupTestApp, cookieHeader, makeTestApp } from "./helpers.js";
import { classifyWhatsAppText, promotions } from "../src/server/domain/reservations.js";

describe("domínio de reservas", () => {
  it("promove a fila por ordem de chegada, sem furar quem não coube", () => {
    const waiting = [
      { id: 1, partySize: 6 },
      { id: 2, partySize: 2 },
      { id: 3, partySize: 2 },
    ];
    // 4 lugares livres: o primeiro (6) não cabe, ninguém fura a fila.
    expect(promotions(10, [6], waiting)).toEqual([]);
    // 8 livres: promove 6 + 2 e para.
    expect(promotions(10, [2], waiting).map((w) => w.id)).toEqual([1, 2]);
  });

  it("classifica mensagens do simulador", () => {
    expect(classifyWhatsAppText("Quero reservar uma mesa")).toBe("reserva");
    expect(classifyWhatsAppText("CANCELAR minha reserva")).toBe("cancelamento");
    expect(classifyWhatsAppText("Manda o cardápio")).toBe("cardapio");
    expect(classifyWhatsAppText("Qual o horário?")).toBe("horario");
  });
});

describe("API de reservas com lista de espera", () => {
  let ctx: Awaited<ReturnType<typeof makeTestApp>>;
  let app: FastifyInstance;
  let cookie: string;
  const date = "2099-01-10";

  async function register(email: string, slug: string) {
    const reg = await app.inject({
      method: "POST",
      url: "/api/auth/register",
      payload: {
        name: "Dona Teste",
        email,
        password: "senha-teste-123",
        establishmentName: "Casa Teste",
        city: "São Paulo",
      },
    });
    expect(reg.statusCode).toBe(201);
    const c = cookieHeader(reg.headers["set-cookie"]);
    await app.inject({
      method: "PATCH",
      url: "/api/establishment",
      headers: { cookie: c },
      payload: {
        name: "Casa Teste",
        slug,
        city: "São Paulo",
        whatsapp: "11999990000",
        isOpen: true,
        serviceFeePercent: 0,
        kdsAttentionMin: 10,
        kdsLateMin: 20,
      },
    });
    return c;
  }

  async function reserve(name: string, partySize: number, time = "19:00") {
    return app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/reservations",
      payload: {
        customerName: name,
        phone: "(11) 99999-0000",
        partySize,
        slotDate: date,
        slotTime: time,
      },
    });
  }

  beforeEach(async () => {
    ctx = await makeTestApp();
    app = ctx.app;
    cookie = await register("casa@teste.local", "casa-teste");
    const settings = await app.inject({
      method: "PATCH",
      url: "/api/reservations/settings",
      headers: { cookie },
      payload: { capacity: 4 },
    });
    expect(settings.statusCode).toBe(200);
  });

  afterEach(async () => {
    await cleanupTestApp(ctx);
  });

  it("confirma até lotar, espera depois e promove ao cancelar", async () => {
    const a = await reserve("Ana", 4);
    expect(a.statusCode).toBe(201);
    expect(a.json().reservation.status).toBe("confirmada");
    expect(a.json().message.status).toBe("simulada");
    expect(a.json().whatsappSimulated).toBe(true);

    const b = await reserve("Beto", 2);
    expect(b.json().reservation.status).toBe("espera");
    expect(b.json().reservation.waitlistPosition).toBe(1);
    expect(b.json().message.kind).toBe("espera");

    const avail = await app.inject({
      method: "GET",
      url: `/api/public/c/casa-teste/reservations/availability?date=${date}`,
    });
    const slot = avail.json().slots.find((s: { time: string }) => s.time === "19:00");
    expect(slot.remaining).toBe(0);
    expect(slot.waitlistCount).toBe(1);

    const cancel = await app.inject({
      method: "POST",
      url: `/api/public/reservations/${a.json().reservation.publicToken}/cancel`,
      payload: {},
    });
    expect(cancel.statusCode).toBe(200);
    const kinds = cancel.json().messages.map((m: { kind: string }) => m.kind);
    expect(kinds).toEqual(["cancelamento", "promocao"]);

    const beto = await app.inject({
      method: "GET",
      url: `/api/public/reservations/${b.json().reservation.publicToken}`,
    });
    expect(beto.json().reservation.status).toBe("confirmada");
  });

  it("valida telefone, data e horário", async () => {
    const badPhone = await app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/reservations",
      payload: {
        customerName: "Ana",
        phone: "123",
        partySize: 2,
        slotDate: date,
        slotTime: "19:00",
      },
    });
    expect(badPhone.statusCode).toBe(400);

    const past = await reserve("Ana", 2);
    expect(past.statusCode).toBe(201);
    const pastDate = await app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/reservations",
      payload: {
        customerName: "Ana",
        phone: "11999990000",
        partySize: 2,
        slotDate: "2020-01-01",
        slotTime: "19:00",
      },
    });
    expect(pastDate.statusCode).toBe(400);

    const badSlot = await app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/reservations",
      payload: {
        customerName: "Ana",
        phone: "11999990000",
        partySize: 2,
        slotDate: date,
        slotTime: "15:00",
      },
    });
    expect(badSlot.statusCode).toBe(400);
  });

  it("painel exige sessão, isola por estabelecimento e gera lembrete simulado", async () => {
    const anon = await app.inject({ method: "GET", url: `/api/reservations?date=${date}` });
    expect(anon.statusCode).toBe(401);

    const a = await reserve("Ana", 2);
    const id = a.json().reservation.id as number;

    const otherCookie = await register("outra@teste.local", "outra-casa");
    const otherList = await app.inject({
      method: "GET",
      url: `/api/reservations?date=${date}`,
      headers: { cookie: otherCookie },
    });
    expect(otherList.json().reservations).toEqual([]);
    const otherPatch = await app.inject({
      method: "PATCH",
      url: `/api/reservations/${id}`,
      headers: { cookie: otherCookie },
      payload: { status: "cancelada" },
    });
    expect(otherPatch.statusCode).toBe(404);

    const remind = await app.inject({
      method: "POST",
      url: `/api/reservations/${id}/remind`,
      headers: { cookie },
      payload: {},
    });
    expect(remind.statusCode).toBe(200);
    expect(remind.json().message.kind).toBe("lembrete");
    expect(remind.json().message.status).toBe("simulada");
    expect(remind.json().whatsappUrl).toContain("wa.me/11999990000");
  });

  it("simulador de WhatsApp responde e registra como simulada", async () => {
    const res = await app.inject({
      method: "POST",
      url: "/api/public/c/casa-teste/whatsapp/simulate",
      payload: { from: "(11) 98888-7777", text: "Quero reservar uma mesa para hoje" },
    });
    expect(res.statusCode).toBe(200);
    expect(res.json().intent).toBe("reserva");
    expect(res.json().reply).toContain("/c/casa-teste/reservar");
    expect(res.json().message.status).toBe("simulada");
  });
});
