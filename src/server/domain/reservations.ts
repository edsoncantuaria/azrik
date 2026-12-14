/** Regras puras de reserva: horários, capacidade, fila e mensagens. */

export const RESERVATION_SLOTS = [
  "11:00",
  "12:00",
  "13:00",
  "18:00",
  "19:00",
  "20:00",
  "21:00",
  "22:00",
] as const;

export type ReservationStatus = "confirmada" | "espera" | "cancelada" | "sentada";

export function normalizePhone(raw: string): string {
  return raw.replace(/\D/g, "");
}

export function isValidPhone(raw: string): boolean {
  const digits = normalizePhone(raw);
  return digits.length >= 10 && digits.length <= 13;
}

export function isValidSlotDate(date: string, today: string): boolean {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) return false;
  const parsed = new Date(`${date}T12:00:00Z`);
  if (Number.isNaN(parsed.getTime())) return false;
  if (parsed.toISOString().slice(0, 10) !== date) return false;
  return date >= today;
}

/** Lugares restantes no horário, sem passar de zero. */
export function remainingSeats(capacity: number, confirmedPartySizes: number[]): number {
  const used = confirmedPartySizes.reduce((s, n) => s + n, 0);
  return Math.max(0, capacity - used);
}

export function decideStatus(
  capacity: number,
  confirmedPartySizes: number[],
  partySize: number,
): "confirmada" | "espera" {
  return partySize <= remainingSeats(capacity, confirmedPartySizes) ? "confirmada" : "espera";
}

/**
 * Quem sai da espera quando libera lugar: fila por ordem de chegada,
 * promovendo quem couber nos lugares restantes (sem furar a vez de quem
 * chegou antes e não coube — esse continua na frente para a próxima vaga).
 */
export function promotions<T extends { id: number; partySize: number }>(
  capacity: number,
  confirmedPartySizes: number[],
  waitlist: T[],
): T[] {
  let remaining = remainingSeats(capacity, confirmedPartySizes);
  const promoted: T[] = [];
  for (const entry of waitlist) {
    if (entry.partySize > remaining) break;
    promoted.push(entry);
    remaining -= entry.partySize;
  }
  return promoted;
}

export function formatSlotBR(date: string, time: string): string {
  const [, m, d] = date.split("-");
  return `${d}/${m} às ${time}`;
}

export type MessageKind =
  | "confirmacao"
  | "espera"
  | "promocao"
  | "lembrete"
  | "cancelamento"
  | "atendimento";

export function reservationMessage(
  kind: Exclude<MessageKind, "atendimento">,
  data: {
    establishmentName: string;
    customerName: string;
    partySize: number;
    slotDate: string;
    slotTime: string;
    waitlistPosition?: number;
  },
): string {
  const when = formatSlotBR(data.slotDate, data.slotTime);
  const people = data.partySize === 1 ? "1 pessoa" : `${data.partySize} pessoas`;
  switch (kind) {
    case "confirmacao":
      return `Olá, ${data.customerName}! Reserva confirmada na ${data.establishmentName}: ${when}, ${people}. Para cancelar, responda CANCELAR.`;
    case "espera":
      return `Olá, ${data.customerName}! O horário de ${when} na ${data.establishmentName} lotou. Posição ${data.waitlistPosition ?? 1} na lista de espera (${people}); aviso automático se liberar vaga.`;
    case "promocao":
      return `Boa notícia, ${data.customerName}! Liberou vaga na ${data.establishmentName}: reserva confirmada para ${when}, ${people}.`;
    case "lembrete":
      return `Lembrete da ${data.establishmentName}: reserva de ${data.customerName} hoje, ${when}, ${people}.`;
    case "cancelamento":
      return `Reserva cancelada na ${data.establishmentName}: ${when}, ${people}. Obrigado pelo aviso, ${data.customerName}.`;
  }
}

/** Classificador simples do simulador de atendimento (sem IA, sem envio real). */
export function classifyWhatsAppText(
  raw: string,
): "reserva" | "cancelamento" | "cardapio" | "horario" | "outro" {
  const text = raw
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "");
  if (/\bcancel/.test(text)) return "cancelamento";
  if (/reserv|mesa|espera/.test(text)) return "reserva";
  if (/cardapio|menu|preco|prato/.test(text)) return "cardapio";
  if (/horario|abre|fecha|endereco|onde/.test(text)) return "horario";
  return "outro";
}
