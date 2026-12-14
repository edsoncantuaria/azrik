import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { badRequest, notFound } from "../lib/errors.js";
import { nowIso, transaction, type Db } from "../db/database.js";
import { makePublicToken } from "../lib/auth.js";
import { getEstBySlug } from "../lib/public-view.js";
import { requireEstablishment } from "../lib/ownership.js";
import { dayKey } from "../domain/daily-number.js";
import {
  RESERVATION_SLOTS,
  classifyWhatsAppText,
  decideStatus,
  formatSlotBR,
  isValidPhone,
  isValidSlotDate,
  normalizePhone,
  promotions,
  remainingSeats,
  reservationMessage,
  type MessageKind,
} from "../domain/reservations.js";

const createSchema = z.object({
  customerName: z.string().trim().min(2).max(80),
  phone: z.string().trim().min(8).max(20),
  partySize: z.number().int().min(1).max(30),
  slotDate: z.string().trim(),
  slotTime: z.string().trim(),
  note: z.string().trim().max(280).optional().default(""),
});

type Row = Record<string, unknown>;

function mapReservation(row: Row, waitlistPosition?: number) {
  return {
    id: Number(row.id),
    customerName: String(row.customer_name),
    phone: String(row.phone),
    partySize: Number(row.party_size),
    slotDate: String(row.slot_date),
    slotTime: String(row.slot_time),
    status: String(row.status),
    note: (row.note as string | null) ?? null,
    publicToken: String(row.public_token),
    waitlistPosition: waitlistPosition ?? null,
    createdAt: String(row.created_at),
  };
}

function logMessage(
  db: Db,
  establishmentId: number,
  reservationId: number | null,
  kind: MessageKind,
  phone: string,
  body: string,
): { id: number; kind: MessageKind; phone: string; body: string; status: string } {
  const info = db
    .prepare(
      `INSERT INTO reservation_messages (establishment_id, reservation_id, channel, kind, phone, body, status, created_at)
       VALUES (?, ?, 'whatsapp', ?, ?, ?, 'simulada', ?)`,
    )
    .run(establishmentId, reservationId, kind, phone, body, nowIso());
  return { id: Number(info.lastInsertRowid), kind, phone, body, status: "simulada" };
}

function confirmedSizes(db: Db, establishmentId: number, date: string, time: string): number[] {
  return (
    db
      .prepare(
        `SELECT party_size FROM reservations
         WHERE establishment_id = ? AND slot_date = ? AND slot_time = ? AND status IN ('confirmada', 'sentada')`,
      )
      .all(establishmentId, date, time) as Array<{ party_size: number }>
  ).map((r) => Number(r.party_size));
}

function waitlistRows(db: Db, establishmentId: number, date: string, time: string): Row[] {
  return db
    .prepare(
      `SELECT * FROM reservations
       WHERE establishment_id = ? AND slot_date = ? AND slot_time = ? AND status = 'espera'
       ORDER BY created_at ASC, id ASC`,
    )
    .all(establishmentId, date, time) as Row[];
}

/** Promove a fila depois de um cancelamento; devolve as mensagens geradas. */
function promoteWaitlist(
  db: Db,
  est: Row,
  date: string,
  time: string,
): Array<ReturnType<typeof logMessage>> {
  const establishmentId = Number(est.id);
  const capacity = Number(est.reservation_capacity ?? 20);
  const waiting = waitlistRows(db, establishmentId, date, time).map((r) => ({
    row: r,
    id: Number(r.id),
    partySize: Number(r.party_size),
  }));
  const promoted = promotions(capacity, confirmedSizes(db, establishmentId, date, time), waiting);
  const messages: Array<ReturnType<typeof logMessage>> = [];
  for (const entry of promoted) {
    db.prepare("UPDATE reservations SET status = 'confirmada', updated_at = ? WHERE id = ?").run(
      nowIso(),
      entry.id,
    );
    messages.push(
      logMessage(
        db,
        establishmentId,
        entry.id,
        "promocao",
        String(entry.row.phone),
        reservationMessage("promocao", {
          establishmentName: String(est.name),
          customerName: String(entry.row.customer_name),
          partySize: entry.partySize,
          slotDate: date,
          slotTime: time,
        }),
      ),
    );
  }
  return messages;
}

function cancelReservation(db: Db, est: Row, row: Row) {
  const establishmentId = Number(est.id);
  return transaction(db, () => {
    db.prepare("UPDATE reservations SET status = 'cancelada', updated_at = ? WHERE id = ?").run(
      nowIso(),
      Number(row.id),
    );
    const messages = [
      logMessage(
        db,
        establishmentId,
        Number(row.id),
        "cancelamento",
        String(row.phone),
        reservationMessage("cancelamento", {
          establishmentName: String(est.name),
          customerName: String(row.customer_name),
          partySize: Number(row.party_size),
          slotDate: String(row.slot_date),
          slotTime: String(row.slot_time),
        }),
      ),
    ];
    if (row.status === "confirmada" || row.status === "sentada") {
      messages.push(...promoteWaitlist(db, est, String(row.slot_date), String(row.slot_time)));
    }
    const updated = db
      .prepare("SELECT * FROM reservations WHERE id = ?")
      .get(Number(row.id)) as Row;
    return { reservation: mapReservation(updated), messages };
  });
}

export function registerReservationRoutes(app: FastifyInstance): void {
  const db = app.deps.db;
  const publicLimit = {
    config: {
      rateLimit: { max: app.deps.config.orderRateLimitPerMinute, timeWindow: "1 minute" },
    },
  };
  const today = () => dayKey(new Date(), app.deps.config.timezone);

  function availability(est: Row, date: string) {
    const capacity = Number(est.reservation_capacity ?? 20);
    return RESERVATION_SLOTS.map((time) => {
      const remaining = remainingSeats(capacity, confirmedSizes(db, Number(est.id), date, time));
      const waiting = waitlistRows(db, Number(est.id), date, time).length;
      return { time, capacity, remaining, waitlistCount: waiting };
    });
  }

  app.get("/api/public/c/:slug/reservations/availability", async (req) => {
    const { slug } = req.params as { slug: string };
    const { date } = req.query as { date?: string };
    const est = getEstBySlug(db, slug);
    if (!est) throw notFound("Estabelecimento não encontrado.");
    const slotDate = date ?? today();
    if (!isValidSlotDate(slotDate, today())) throw badRequest("Data de reserva inválida.");
    return {
      establishment: {
        name: est.name,
        slug: est.slug,
        city: est.city,
        whatsapp: est.whatsapp ?? null,
      },
      date: slotDate,
      slots: availability(est, slotDate),
    };
  });

  app.post("/api/public/c/:slug/reservations", publicLimit, async (req, reply) => {
    const { slug } = req.params as { slug: string };
    const body = createSchema.parse(req.body);
    const est = getEstBySlug(db, slug);
    if (!est) throw notFound("Estabelecimento não encontrado.");
    if (!isValidPhone(body.phone)) {
      throw badRequest("Informe um WhatsApp válido com DDD.", "phone_invalid");
    }
    if (!isValidSlotDate(body.slotDate, today())) {
      throw badRequest("Escolha uma data de hoje em diante.", "date_invalid");
    }
    if (!(RESERVATION_SLOTS as readonly string[]).includes(body.slotTime)) {
      throw badRequest("Horário de reserva indisponível.", "slot_invalid");
    }
    const establishmentId = Number(est.id);
    const capacity = Number(est.reservation_capacity ?? 20);
    const phone = normalizePhone(body.phone);

    const result = transaction(db, () => {
      // Capacidade conferida dentro da transação: sem overbooking.
      const status = decideStatus(
        capacity,
        confirmedSizes(db, establishmentId, body.slotDate, body.slotTime),
        body.partySize,
      );
      const now = nowIso();
      const info = db
        .prepare(
          `INSERT INTO reservations (establishment_id, customer_name, phone, party_size, slot_date, slot_time, status, note, public_token, created_at, updated_at)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
        )
        .run(
          establishmentId,
          body.customerName,
          phone,
          body.partySize,
          body.slotDate,
          body.slotTime,
          status,
          body.note?.trim() || null,
          makePublicToken(),
          now,
          now,
        );
      const row = db
        .prepare("SELECT * FROM reservations WHERE id = ?")
        .get(Number(info.lastInsertRowid)) as Row;
      const position =
        status === "espera"
          ? waitlistRows(db, establishmentId, body.slotDate, body.slotTime).findIndex(
              (r) => Number(r.id) === Number(row.id),
            ) + 1
          : undefined;
      const message = logMessage(
        db,
        establishmentId,
        Number(row.id),
        status === "confirmada" ? "confirmacao" : "espera",
        phone,
        reservationMessage(status === "confirmada" ? "confirmacao" : "espera", {
          establishmentName: String(est.name),
          customerName: body.customerName,
          partySize: body.partySize,
          slotDate: body.slotDate,
          slotTime: body.slotTime,
          waitlistPosition: position,
        }),
      );
      return { reservation: mapReservation(row, position), message };
    });

    return reply.status(201).send({
      ...result,
      whatsappSimulated: true,
      whatsappUrl: `https://wa.me/${phone}?text=${encodeURIComponent(result.message.body)}`,
    });
  });

  app.get("/api/public/reservations/:token", async (req) => {
    const { token } = req.params as { token: string };
    const row = db.prepare("SELECT * FROM reservations WHERE public_token = ?").get(token) as
      | Row
      | undefined;
    if (!row) throw notFound("Reserva não encontrada.");
    const est = db
      .prepare("SELECT name, slug FROM establishments WHERE id = ?")
      .get(Number(row.establishment_id)) as Row;
    const position =
      row.status === "espera"
        ? waitlistRows(
            db,
            Number(row.establishment_id),
            String(row.slot_date),
            String(row.slot_time),
          ).findIndex((r) => Number(r.id) === Number(row.id)) + 1
        : undefined;
    return {
      reservation: mapReservation(row, position),
      establishment: { name: est.name, slug: est.slug },
    };
  });

  app.post("/api/public/reservations/:token/cancel", publicLimit, async (req) => {
    const { token } = req.params as { token: string };
    const row = db.prepare("SELECT * FROM reservations WHERE public_token = ?").get(token) as
      | Row
      | undefined;
    if (!row) throw notFound("Reserva não encontrada.");
    if (row.status === "cancelada") throw badRequest("Reserva já cancelada.");
    const est = db
      .prepare("SELECT * FROM establishments WHERE id = ?")
      .get(Number(row.establishment_id)) as Row;
    return { ...cancelReservation(db, est, row), whatsappSimulated: true };
  });

  /**
   * Simulador do webhook do WhatsApp: mesmo formato de entrada que um fluxo
   * n8n/Cloud API mandaria, resposta gerada localmente e registrada como
   * simulada. Nenhuma mensagem real é enviada sem credencial configurada.
   */
  app.post("/api/public/c/:slug/whatsapp/simulate", publicLimit, async (req) => {
    const { slug } = req.params as { slug: string };
    const body = z
      .object({ from: z.string().trim().min(8).max(20), text: z.string().trim().min(1).max(500) })
      .parse(req.body);
    const est = getEstBySlug(db, slug);
    if (!est) throw notFound("Estabelecimento não encontrado.");
    if (!isValidPhone(body.from)) throw badRequest("Informe um WhatsApp válido com DDD.");
    const intent = classifyWhatsAppText(body.text);
    const baseUrl = app.deps.config.baseUrl;
    const replyText =
      intent === "reserva"
        ? `Para reservar na ${est.name}, escolha data e horário: ${baseUrl}/c/${est.slug}/reservar`
        : intent === "cancelamento"
          ? `Para cancelar, abra o link da reserva recebido na confirmação ou fale com a casa.`
          : intent === "cardapio"
            ? `Cardápio da ${est.name}: ${baseUrl}/c/${est.slug}`
            : intent === "horario"
              ? `${est.name}${est.city ? ` · ${est.city}` : ""}. Reservas: ${baseUrl}/c/${est.slug}/reservar`
              : `Atendimento da ${est.name}: envie RESERVA, CARDÁPIO ou HORÁRIO.`;
    const message = logMessage(
      db,
      Number(est.id),
      null,
      "atendimento",
      normalizePhone(body.from),
      replyText,
    );
    return { intent, reply: replyText, message, whatsappSimulated: true };
  });

  // ---- Painel da casa (sessão + escopo do estabelecimento) ----

  app.get("/api/reservations", async (req) => {
    const { establishmentId, est } = requireEstablishment(db, req);
    const { date } = req.query as { date?: string };
    const slotDate = date ?? today();
    const rows = db
      .prepare(
        `SELECT * FROM reservations
         WHERE establishment_id = ? AND slot_date = ?
         ORDER BY slot_time ASC, created_at ASC, id ASC`,
      )
      .all(establishmentId, slotDate) as Row[];
    const messages = db
      .prepare(
        `SELECT id, reservation_id, kind, phone, body, status, created_at
         FROM reservation_messages WHERE establishment_id = ?
         ORDER BY id DESC LIMIT 30`,
      )
      .all(establishmentId) as Row[];
    return {
      date: slotDate,
      capacity: Number(est.reservation_capacity ?? 20),
      slots: availability(est, slotDate),
      reservations: rows.map((r) => mapReservation(r)),
      messages: messages.map((m) => ({
        id: Number(m.id),
        reservationId: m.reservation_id === null ? null : Number(m.reservation_id),
        kind: String(m.kind),
        phone: String(m.phone),
        body: String(m.body),
        status: String(m.status),
        createdAt: String(m.created_at),
      })),
    };
  });

  app.patch("/api/reservations/settings", async (req) => {
    const { establishmentId } = requireEstablishment(db, req);
    const body = z.object({ capacity: z.number().int().min(1).max(500) }).parse(req.body);
    db.prepare("UPDATE establishments SET reservation_capacity = ? WHERE id = ?").run(
      body.capacity,
      establishmentId,
    );
    return { capacity: body.capacity };
  });

  app.patch("/api/reservations/:id", async (req) => {
    const { establishmentId, est } = requireEstablishment(db, req);
    const id = Number((req.params as { id: string }).id);
    const body = z.object({ status: z.enum(["cancelada", "sentada"]) }).parse(req.body);
    const row = db
      .prepare("SELECT * FROM reservations WHERE id = ? AND establishment_id = ?")
      .get(id, establishmentId) as Row | undefined;
    if (!row) throw notFound("Reserva não encontrada.");
    if (row.status === "cancelada") throw badRequest("Reserva já cancelada.");
    if (body.status === "cancelada") {
      return { ...cancelReservation(db, est, row), whatsappSimulated: true };
    }
    if (row.status !== "confirmada") {
      throw badRequest("Só reserva confirmada pode ser marcada como sentada.");
    }
    db.prepare("UPDATE reservations SET status = 'sentada', updated_at = ? WHERE id = ?").run(
      nowIso(),
      id,
    );
    const updated = db.prepare("SELECT * FROM reservations WHERE id = ?").get(id) as Row;
    return { reservation: mapReservation(updated), messages: [] };
  });

  app.post("/api/reservations/:id/remind", async (req) => {
    const { establishmentId, est } = requireEstablishment(db, req);
    const id = Number((req.params as { id: string }).id);
    const row = db
      .prepare("SELECT * FROM reservations WHERE id = ? AND establishment_id = ?")
      .get(id, establishmentId) as Row | undefined;
    if (!row) throw notFound("Reserva não encontrada.");
    if (row.status !== "confirmada") {
      throw badRequest("Lembrete só para reserva confirmada.");
    }
    const message = logMessage(
      db,
      establishmentId,
      id,
      "lembrete",
      String(row.phone),
      reservationMessage("lembrete", {
        establishmentName: String(est.name),
        customerName: String(row.customer_name),
        partySize: Number(row.party_size),
        slotDate: String(row.slot_date),
        slotTime: String(row.slot_time),
      }),
    );
    return {
      message,
      whatsappSimulated: true,
      whatsappUrl: `https://wa.me/${String(row.phone)}?text=${encodeURIComponent(message.body)}`,
      slotLabel: formatSlotBR(String(row.slot_date), String(row.slot_time)),
    };
  });
}
