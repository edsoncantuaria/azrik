import { useCallback, useEffect, useState } from "react";
import { useToast } from "../components/Toast";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { Field, Input } from "../ui/Field";
import { InfoTip } from "../ui/InfoTip";
import { CardSkeletonList } from "../ui/Skeleton";

interface Reservation {
  id: number;
  customerName: string;
  phone: string;
  partySize: number;
  slotDate: string;
  slotTime: string;
  status: string;
  note: string | null;
}

interface Message {
  id: number;
  kind: string;
  phone: string;
  body: string;
  status: string;
  createdAt: string;
}

interface Slot {
  time: string;
  capacity: number;
  remaining: number;
  waitlistCount: number;
}

interface Payload {
  date: string;
  capacity: number;
  slots: Slot[];
  reservations: Reservation[];
  messages: Message[];
}

const STATUS_LABEL: Record<string, string> = {
  confirmada: "Confirmada",
  espera: "Lista de espera",
  cancelada: "Cancelada",
  sentada: "Sentada",
};

const KIND_LABEL: Record<string, string> = {
  confirmacao: "Confirmação",
  espera: "Espera",
  promocao: "Vaga liberada",
  lembrete: "Lembrete",
  cancelamento: "Cancelamento",
  atendimento: "Atendimento",
};

function todayIso(): string {
  const d = new Date();
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

export function ReservationsPage() {
  const { establishment } = useAuth();
  const { show } = useToast();
  const [date, setDate] = useState(todayIso());
  const [data, setData] = useState<Payload | null>(null);
  const [loading, setLoading] = useState(true);
  const [capacity, setCapacity] = useState(20);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [simFrom, setSimFrom] = useState("");
  const [simText, setSimText] = useState("Quero reservar uma mesa");
  const [simReply, setSimReply] = useState<string | null>(null);

  const load = useCallback(async () => {
    try {
      const payload = await api<Payload>(`/api/reservations?date=${date}`);
      setData(payload);
      setCapacity(payload.capacity);
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Não foi possível carregar as reservas.",
        "error",
        {
          label: "Tentar novamente",
          run: () => void load(),
        },
      );
    } finally {
      setLoading(false);
    }
  }, [date, show]);

  useEffect(() => {
    void load();
  }, [load]);

  async function act(reservation: Reservation, status: "cancelada" | "sentada") {
    setBusyId(reservation.id);
    try {
      const res = await api<{ messages: Message[] }>(`/api/reservations/${reservation.id}`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      const promoted = res.messages.filter((m) => m.kind === "promocao").length;
      show(
        status === "sentada"
          ? "Reserva marcada como sentada."
          : promoted > 0
            ? `Reserva cancelada. ${promoted} da espera promovida(s) com aviso gerado.`
            : "Reserva cancelada.",
        "success",
      );
      await load();
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível atualizar.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function remind(reservation: Reservation) {
    setBusyId(reservation.id);
    try {
      await api(`/api/reservations/${reservation.id}/remind`, { method: "POST", body: "{}" });
      show("Lembrete gerado (envio simulado, registrado abaixo).", "success");
      await load();
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível gerar o lembrete.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function saveCapacity() {
    try {
      await api("/api/reservations/settings", {
        method: "PATCH",
        body: JSON.stringify({ capacity }),
      });
      show("Capacidade por horário atualizada.", "success");
      await load();
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível salvar.", "error");
    }
  }

  async function simulate() {
    if (!establishment) return;
    try {
      const res = await api<{ intent: string; reply: string }>(
        `/api/public/c/${encodeURIComponent(establishment.slug)}/whatsapp/simulate`,
        {
          method: "POST",
          body: JSON.stringify({ from: simFrom.trim(), text: simText.trim() }),
        },
      );
      setSimReply(res.reply);
      await load();
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível simular.", "error");
    }
  }

  const active = (data?.reservations ?? []).filter((r) => r.status !== "cancelada");
  const confirmed = active.filter((r) => r.status === "confirmada" || r.status === "sentada");
  const waiting = active.filter((r) => r.status === "espera");

  function reservationCard(r: Reservation, position?: number) {
    return (
      <article key={r.id} className="plate p-4 grid gap-2">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h3 className="font-display text-lg m-0">
            <span className="tabular-nums">{r.slotTime}</span> · {r.customerName}
          </h3>
          <span className={`tag-tile ${r.status === "espera" ? "" : "tag-tile--teal"}`}>
            {STATUS_LABEL[r.status] ?? r.status}
            {position !== undefined ? ` · ${position}ª` : ""}
          </span>
        </div>
        <p className="text-sm text-[var(--ink-muted)] tabular-nums">
          {r.partySize} {r.partySize === 1 ? "pessoa" : "pessoas"} · WhatsApp {r.phone}
          {r.note ? ` · ${r.note}` : ""}
        </p>
        <div className="flex flex-wrap gap-2">
          {r.status === "confirmada" && (
            <>
              <Button
                variant="teal"
                size="sm"
                loading={busyId === r.id}
                onClick={() => void act(r, "sentada")}
              >
                Sentada
              </Button>
              <Button
                variant="butter"
                size="sm"
                loading={busyId === r.id}
                onClick={() => void remind(r)}
              >
                Gerar lembrete
              </Button>
            </>
          )}
          <Button
            variant="ghost"
            size="sm"
            loading={busyId === r.id}
            onClick={() => void act(r, "cancelada")}
          >
            Cancelar
          </Button>
        </div>
      </article>
    );
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <span className="pill-kicker pill-kicker--butter">Salão</span>
          <h1 className="page-head__title">Reservas</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Capacidade por horário, lista de espera e avisos de WhatsApp registrados.
          </p>
        </div>
        {establishment && (
          <a
            className="btn btn--teal btn--sm"
            href={`/c/${encodeURIComponent(establishment.slug)}/reservar`}
            target="_blank"
            rel="noreferrer"
          >
            Abrir página de reserva
          </a>
        )}
      </header>

      <section className="plate p-5 mb-4 grid gap-4">
        <div className="flex flex-wrap items-end gap-4">
          <Field id="res-panel-date" label="Data">
            <Input
              id="res-panel-date"
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
            />
          </Field>
          <Field id="res-capacity" label="Lugares por horário">
            <Input
              id="res-capacity"
              type="number"
              min={1}
              max={500}
              value={capacity}
              onChange={(e) => setCapacity(Number(e.target.value))}
            />
          </Field>
          <Button variant="teal" size="sm" onClick={() => void saveCapacity()}>
            Salvar capacidade
          </Button>
          <InfoTip
            label="Como a espera funciona"
            text="Quando um horário lota, novas reservas entram na lista de espera por ordem de chegada. Ao cancelar uma confirmada, quem couber nos lugares liberados é promovido e o aviso de vaga liberada é gerado e registrado."
          />
        </div>
        <div className="res-slots" aria-label="Ocupação por horário">
          {(data?.slots ?? []).map((slot) => (
            <span key={slot.time} className="res-slot res-slot--static">
              <strong className="tabular-nums">{slot.time}</strong>
              <span>
                {slot.capacity - slot.remaining}/{slot.capacity} lugares
                {slot.waitlistCount > 0 ? ` · ${slot.waitlistCount} na espera` : ""}
              </span>
            </span>
          ))}
        </div>
      </section>

      {loading && !data ? (
        <CardSkeletonList count={3} />
      ) : active.length === 0 ? (
        <EmptyState
          title="Nenhuma reserva neste dia"
          description="Compartilhe a página de reserva ou o cardápio para receber as primeiras."
        />
      ) : (
        <div className="grid gap-6 lg:grid-cols-2 items-start">
          <section className="grid gap-3" aria-labelledby="res-confirmadas">
            <h2 id="res-confirmadas" className="font-display text-xl m-0">
              Confirmadas ({confirmed.length})
            </h2>
            {confirmed.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">Nenhuma confirmada.</p>
            ) : (
              confirmed.map((r) => reservationCard(r))
            )}
          </section>
          <section className="grid gap-3" aria-labelledby="res-espera">
            <h2 id="res-espera" className="font-display text-xl m-0">
              Lista de espera ({waiting.length})
            </h2>
            {waiting.length === 0 ? (
              <p className="text-sm text-[var(--ink-muted)]">Ninguém esperando.</p>
            ) : (
              waiting.map((r, idx) => reservationCard(r, idx + 1))
            )}
          </section>
        </div>
      )}

      <section className="plate p-5 mt-6 grid gap-4" aria-labelledby="res-sim">
        <div className="flex items-center gap-2">
          <h2 id="res-sim" className="font-display text-xl m-0">
            Simulador de WhatsApp
          </h2>
          <InfoTip
            label="Sobre o simulador"
            text="Mesma entrada que um fluxo n8n ou a Cloud API mandaria (número + texto). A resposta é gerada e registrada como simulada; nenhum envio real acontece sem credencial configurada."
          />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <Field id="sim-from" label="WhatsApp de quem escreve">
            <Input
              id="sim-from"
              value={simFrom}
              maxLength={20}
              inputMode="tel"
              onChange={(e) => setSimFrom(e.target.value)}
              placeholder="(11) 99999-0000"
            />
          </Field>
          <Field id="sim-text" label="Mensagem recebida">
            <Input
              id="sim-text"
              value={simText}
              maxLength={500}
              onChange={(e) => setSimText(e.target.value)}
            />
          </Field>
        </div>
        <div>
          <Button
            variant="teal"
            size="sm"
            disabled={simFrom.trim().length < 8 || simText.trim().length === 0}
            onClick={() => void simulate()}
          >
            Simular atendimento
          </Button>
        </div>
        {simReply && (
          <div className="res-message" aria-live="polite">
            <p className="res-message__label">Resposta gerada (simulada)</p>
            <p>{simReply}</p>
          </div>
        )}
      </section>

      <section className="plate p-5 mt-6 grid gap-3" aria-labelledby="res-msgs">
        <h2 id="res-msgs" className="font-display text-xl m-0">
          Avisos registrados
        </h2>
        {(data?.messages ?? []).length === 0 ? (
          <p className="text-sm text-[var(--ink-muted)]">Nenhum aviso ainda.</p>
        ) : (
          <ul className="cal-breakdown">
            {(data?.messages ?? []).map((m) => (
              <li key={m.id}>
                <span>
                  <strong>{KIND_LABEL[m.kind] ?? m.kind}</strong> · {m.phone} · {m.body}
                </span>
                <span className="tag-tile">simulada</span>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}
