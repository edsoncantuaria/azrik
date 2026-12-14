import { useCallback, useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { BrandMark } from "../components/Brand";
import { api, ApiError } from "../lib/api";
import { Button } from "../ui/Button";
import { Field, Input, Textarea } from "../ui/Field";
import { InfoTip } from "../ui/InfoTip";
import { CardSkeletonList } from "../ui/Skeleton";

interface Slot {
  time: string;
  capacity: number;
  remaining: number;
  waitlistCount: number;
}

interface Availability {
  establishment: { name: string; slug: string; city: string; whatsapp: string | null };
  date: string;
  slots: Slot[];
}

interface Reservation {
  id: number;
  customerName: string;
  phone: string;
  partySize: number;
  slotDate: string;
  slotTime: string;
  status: string;
  publicToken: string;
  waitlistPosition: number | null;
}

interface Created {
  reservation: Reservation;
  message: { body: string; status: string };
  whatsappSimulated: boolean;
  whatsappUrl: string;
}

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export function PublicReservePage() {
  const { slug = "" } = useParams();
  const [date, setDate] = useState(todayIso());
  const [data, setData] = useState<Availability | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [time, setTime] = useState<string | null>(null);
  const [name, setName] = useState("");
  const [phone, setPhone] = useState("");
  const [partySize, setPartySize] = useState(2);
  const [note, setNote] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [created, setCreated] = useState<Created | null>(null);
  const [canceled, setCanceled] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const payload = await api<Availability>(
        `/api/public/c/${encodeURIComponent(slug)}/reservations/availability?date=${date}`,
      );
      setData(payload);
      setError(null);
      setTime((prev) =>
        prev && payload.slots.some((s) => s.time === prev)
          ? prev
          : (payload.slots.find((s) => s.remaining > 0)?.time ?? payload.slots[0]?.time ?? null),
      );
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar os horários.");
    } finally {
      setLoading(false);
    }
  }, [slug, date]);

  useEffect(() => {
    void load();
  }, [load]);

  async function submit() {
    if (!time) return;
    setSubmitting(true);
    setError(null);
    try {
      const res = await api<Created>(`/api/public/c/${encodeURIComponent(slug)}/reservations`, {
        method: "POST",
        body: JSON.stringify({
          customerName: name.trim(),
          phone: phone.trim(),
          partySize,
          slotDate: date,
          slotTime: time,
          note: note.trim(),
        }),
      });
      setCreated(res);
      setCanceled(false);
      void load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível reservar.");
    } finally {
      setSubmitting(false);
    }
  }

  async function cancel() {
    if (!created) return;
    try {
      await api(
        `/api/public/reservations/${encodeURIComponent(created.reservation.publicToken)}/cancel`,
        {
          method: "POST",
          body: "{}",
        },
      );
      setCanceled(true);
      void load();
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível cancelar.");
    }
  }

  const selectedSlot = data?.slots.find((s) => s.time === time) ?? null;
  const willWait = selectedSlot !== null && partySize > selectedSlot.remaining;

  return (
    <div className="res-page">
      <div className="awning-top-bar" aria-hidden="true" />
      <header className="res-hero">
        <div className="wrap res-hero__inner">
          <Link to={`/c/${encodeURIComponent(slug)}`} aria-label="Voltar ao cardápio">
            <BrandMark tone="light" size={50} />
          </Link>
          <div>
            <span className="pill-kicker pill-kicker--butter">Reservas</span>
            <h1 className="res-hero__title">{data?.establishment.name ?? "Reservar mesa"}</h1>
            <p className="res-hero__meta">
              Horário lotado entra na lista de espera, com aviso quando liberar vaga.
            </p>
          </div>
        </div>
      </header>

      <main id="conteudo" className="wrap res-layout">
        {error && (
          <div role="alert" className="res-alert">
            {error}
          </div>
        )}

        {created ? (
          <section className="plate plate--accent p-6 grid gap-4" aria-live="polite">
            <div>
              <span
                className={`pill-kicker ${canceled ? "pill-kicker--guava" : "pill-kicker--teal"}`}
              >
                {canceled
                  ? "Cancelada"
                  : created.reservation.status === "confirmada"
                    ? "Reserva confirmada"
                    : `Lista de espera · posição ${created.reservation.waitlistPosition ?? 1}`}
              </span>
              <h2 className="font-display text-3xl mt-3 mb-1">
                {created.reservation.slotDate.split("-").reverse().join("/")} às{" "}
                {created.reservation.slotTime}
              </h2>
              <p className="font-bold text-[var(--ink-muted)]">
                {created.reservation.customerName} · {created.reservation.partySize}{" "}
                {created.reservation.partySize === 1 ? "pessoa" : "pessoas"}
              </p>
            </div>
            <div className="res-message">
              <p className="res-message__label">Mensagem de WhatsApp (simulada neste ambiente)</p>
              <p>{created.message.body}</p>
            </div>
            {!canceled && (
              <div className="flex flex-wrap gap-2">
                <a
                  className="btn btn--teal"
                  href={created.whatsappUrl}
                  target="_blank"
                  rel="noreferrer"
                >
                  Abrir no WhatsApp
                </a>
                <Button variant="ghost" onClick={() => void cancel()}>
                  Cancelar reserva
                </Button>
              </div>
            )}
            <Button
              variant="ghost"
              onClick={() => {
                setCreated(null);
                setCanceled(false);
              }}
            >
              Fazer outra reserva
            </Button>
          </section>
        ) : loading && !data ? (
          <CardSkeletonList count={3} />
        ) : (
          <section className="plate p-5 grid gap-5">
            <Field id="res-date" label="Data">
              <Input
                id="res-date"
                type="date"
                value={date}
                onChange={(e) => setDate(e.target.value)}
              />
            </Field>

            <div>
              <p className="field__label mb-2">Horário</p>
              <div className="res-slots" role="group" aria-label="Horários de reserva">
                {(data?.slots ?? []).map((slot) => (
                  <button
                    key={slot.time}
                    type="button"
                    className={`res-slot ${time === slot.time ? "is-active" : ""}`}
                    aria-pressed={time === slot.time}
                    onClick={() => setTime(slot.time)}
                  >
                    <strong className="tabular-nums">{slot.time}</strong>
                    <span>
                      {slot.remaining > 0
                        ? `${slot.remaining} lugares`
                        : slot.waitlistCount > 0
                          ? `lotado · ${slot.waitlistCount} na espera`
                          : "lotado · lista de espera"}
                    </span>
                  </button>
                ))}
              </div>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <Field id="res-name" label="Nome">
                <Input
                  id="res-name"
                  value={name}
                  maxLength={80}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="Nome da reserva"
                />
              </Field>
              <Field id="res-phone" label="WhatsApp com DDD">
                <Input
                  id="res-phone"
                  value={phone}
                  maxLength={20}
                  inputMode="tel"
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="(11) 99999-0000"
                />
              </Field>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-3">
              <span className="field__label">Pessoas</span>
              <span className="cal-stepper">
                <button
                  type="button"
                  aria-label="Diminuir pessoas"
                  onClick={() => setPartySize((n) => Math.max(1, n - 1))}
                >
                  −
                </button>
                <strong className="tabular-nums">{partySize}</strong>
                <button
                  type="button"
                  aria-label="Aumentar pessoas"
                  onClick={() => setPartySize((n) => Math.min(30, n + 1))}
                >
                  +
                </button>
              </span>
            </div>

            <Field id="res-note" label="Observação (opcional)">
              <Textarea
                id="res-note"
                rows={2}
                maxLength={280}
                value={note}
                onChange={(e) => setNote(e.target.value)}
                placeholder="Ex.: mesa perto da janela"
              />
            </Field>

            {willWait && (
              <p className="res-wait-note" role="status">
                Horário sem lugares para {partySize} pessoas: a reserva entra na lista de espera.
              </p>
            )}

            <div className="flex items-center gap-2">
              <Button
                fullWidth
                loading={submitting}
                disabled={!time || name.trim().length < 2 || phone.trim().length < 8}
                onClick={() => void submit()}
              >
                {willWait ? "Entrar na lista de espera" : "Confirmar reserva"}
              </Button>
              <InfoTip
                label="Sobre o aviso no WhatsApp"
                text="Confirmação, espera, promoção e lembrete são gerados e registrados. Sem credencial do WhatsApp configurada, o envio é simulado e aparece na tela e no painel da casa."
              />
            </div>
          </section>
        )}
      </main>
    </div>
  );
}
