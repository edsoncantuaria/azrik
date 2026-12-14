import { formatDailyNumber } from "../../lib/format";
import { Button } from "../../ui/Button";
import { IconAlert, IconArrowRight, IconCheck, IconClock, IconFlame } from "../../ui/Icons";
import type { Order, OrderStatus } from "./order-types";

interface KdsTicketProps {
  order: Order;
  elapsedMin: number;
  attentionMin: number;
  lateMin: number;
  isNew: boolean;
  shortcutKey?: number;
  busy: boolean;
  onMove: (order: Order, next: OrderStatus) => void;
}

export function KdsTicket({
  order,
  elapsedMin,
  attentionMin,
  lateMin,
  isNew,
  shortcutKey,
  busy,
  onMove,
}: KdsTicketProps) {
  const urgency: "ok" | "warn" | "late" =
    elapsedMin >= lateMin ? "late" : elapsedMin >= attentionMin ? "warn" : "ok";

  const urgencyLabel =
    urgency === "late" ? "Atrasado" : urgency === "warn" ? "Atenção" : "No tempo";

  const action: {
    status: OrderStatus;
    label: string;
    variant: "primary" | "butter" | "teal";
  } | null =
    order.status === "novo"
      ? { status: "preparando", label: "Começar preparo", variant: "primary" }
      : order.status === "preparando"
        ? { status: "pronto", label: "Marcar pronto", variant: "butter" }
        : order.status === "pronto"
          ? { status: "entregue", label: "Entregue", variant: "teal" }
          : order.status === "entregue" || order.status === "cancelado"
            ? null
            : null;

  return (
    <article
      className={`kds-ticket comanda-card kds-ticket--${urgency} ${isNew ? "order-enter" : ""}`}
      data-order-enter={isNew ? "true" : undefined}
    >
      <span className="comanda-card__hole" aria-hidden="true" />
      <div className="kds-ticket__head">
        <div>
          <h3 className="kds-ticket__table">{order.tableName || order.customerName || "Balcão"}</h3>
          <p
            className={`text-xs font-extrabold kds-ticket__meta tabular-nums ${isNew ? "is-popping" : ""}`}
          >
            {shortcutKey !== undefined && (
              <kbd className="kds-kbd" aria-label={`Tecla ${shortcutKey} avança este pedido`}>
                {shortcutKey}
              </kbd>
            )}{" "}
            {formatDailyNumber(order.dailyNumber)}
            {order.customerName && order.tableName ? ` · ${order.customerName}` : ""}
          </p>
        </div>

        <div className="flex flex-col items-end gap-1">
          <span className={`kds-urgency-pill kds-urgency-pill--${urgency} tabular-nums`}>
            {urgency === "ok" && <IconClock size={14} />}
            {urgency === "warn" && <IconFlame size={14} />}
            {urgency === "late" && <IconAlert size={14} />}
            <span>{elapsedMin < 1 ? "< 1 min" : `${elapsedMin} min`}</span>
          </span>
          <span
            className="text-xs font-extrabold"
            style={{
              color: urgency === "late" ? "#7D152B" : urgency === "warn" ? "#7C4F00" : "#0B6166",
            }}
          >
            {urgencyLabel}
          </span>
        </div>
      </div>

      <div className="kds-ticket__body">
        <div className="grid gap-2.5">
          {order.items.map((item, idx) => (
            <div key={idx} className="kds-item-row">
              <span className="kds-item-qty tabular-nums">{item.quantity}x</span>
              <div className="min-w-0">
                <p className="font-extrabold text-[var(--tinta)]">{item.name}</p>
                {item.options.length > 0 && (
                  <p className="text-xs text-[var(--tinta-suave)]">
                    {item.options.map((o) => o.optionName).join(", ")}
                  </p>
                )}
                {item.note && (
                  <p className="text-xs font-extrabold text-[var(--vinho)] mt-0.5">
                    Obs.: {item.note}
                  </p>
                )}
              </div>
            </div>
          ))}
        </div>

        {order.note && (
          <p className="text-xs font-extrabold px-3 py-2 rounded-xl bg-white text-[var(--vinho)] border border-[var(--papel-borda)]">
            Obs.: {order.note}
          </p>
        )}

        {action && (
          <Button
            variant={action.variant}
            size="lg"
            fullWidth
            loading={busy}
            onClick={() => onMove(order, action.status)}
          >
            {action.label}
            {action.status === "preparando" ? (
              <IconArrowRight size={18} />
            ) : (
              <IconCheck size={18} />
            )}
          </Button>
        )}
      </div>
    </article>
  );
}
