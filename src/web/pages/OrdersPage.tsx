import { useCallback, useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import { CounterOrderSheet } from "../features/orders/CounterOrderSheet";
import { DeliveredSection } from "../features/orders/DeliveredSection";
import { OrderCard } from "../features/orders/OrderCard";
import { ORDER_COLUMNS, type Order, type OrderStatus } from "../features/orders/order-types";
import { PaymentSheet } from "../features/orders/PaymentSheet";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useReducedMotion, withViewTransition } from "../lib/motion";
import { useWs } from "../lib/useWs";
import { Button } from "../ui/Button";
import { Field, Input } from "../ui/Field";
import { IconArrowRight, IconBell, IconCheck, IconFlame, IconPlus } from "../ui/Icons";
import { CardSkeletonList } from "../ui/Skeleton";
import { ConnectionPill } from "../ui/StatusBadge";

export function OrdersPage() {
  const { establishment } = useAuth();
  const { show } = useToast();
  const reduced = useReducedMotion();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [cancelTarget, setCancelTarget] = useState<Order | null>(null);
  const [cancelReason, setCancelReason] = useState("");
  const [paymentTarget, setPaymentTarget] = useState<Order | null>(null);
  const [newOrderOpen, setNewOrderOpen] = useState(false);
  const [busyId, setBusyId] = useState<number | null>(null);
  const [showDelivered, setShowDelivered] = useState(false);
  const [enteredIds, setEnteredIds] = useState<Set<number>>(new Set());
  const [headerMenu, setHeaderMenu] = useState(false);
  const [query, setQuery] = useState("");
  const [onlyUnpaid, setOnlyUnpaid] = useState(false);
  const seenRef = useRef<Set<number>>(new Set());
  const initRef = useRef(false);

  const load = useCallback(async () => {
    try {
      const qs = showDelivered ? "" : "?active=1";
      const data = await api<{ orders: Order[] }>(`/api/orders${qs}`);
      setOrders(data.orders);
      if (!initRef.current) {
        data.orders.forEach((o) => seenRef.current.add(o.id));
        initRef.current = true;
      }
      setError(null);
    } catch (err) {
      setError(err instanceof ApiError ? err.message : "Não foi possível carregar pedidos.");
    } finally {
      setLoading(false);
    }
  }, [showDelivered]);

  useEffect(() => {
    void load();
  }, [load]);

  const wsStatus = useWs("/ws/painel", (msg) => {
    const m = msg as { type?: string; order?: Order };
    if ((m.type === "pedido.criado" || m.type === "pedido.atualizado") && m.order) {
      const incoming = m.order;
      const isNew = m.type === "pedido.criado" && !seenRef.current.has(incoming.id);
      seenRef.current.add(incoming.id);
      if (isNew) {
        setEnteredIds((prev) => new Set(prev).add(incoming.id));
      }
      withViewTransition(() => {
        setOrders((prev) => {
          const exists = prev.some((o) => o.id === incoming.id);
          if (!exists) return [incoming, ...prev];
          return prev.map((o) => (o.id === incoming.id ? incoming : o));
        });
      }, reduced);
    }
  });

  useEffect(() => {
    if (wsStatus === "open") void load();
  }, [wsStatus, load]);

  const active = useMemo(
    () =>
      orders.filter((o) => {
        if (!["novo", "preparando", "pronto"].includes(o.status)) return false;
        if (onlyUnpaid && (o.paymentSummary?.remainingCents ?? o.totalCents) <= 0) return false;
        const q = query.trim().toLowerCase();
        if (!q) return true;
        return (
          `${o.dailyNumber} ${o.customerName ?? ""} ${o.tableName ?? ""}`
            .toLowerCase()
            .includes(q) || o.items.some((item) => item.name.toLowerCase().includes(q))
        );
      }),
    [orders, query, onlyUnpaid],
  );
  const delivered = useMemo(
    () => orders.filter((o) => o.status === "entregue" || o.status === "cancelado"),
    [orders],
  );

  async function move(order: Order, status: OrderStatus) {
    setBusyId(order.id);
    try {
      const data = await api<{ order: Order }>(`/api/orders/${order.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status }),
      });
      withViewTransition(() => {
        setOrders((prev) => prev.map((o) => (o.id === order.id ? data.order : o)));
      }, reduced);
      show(`Pedido ${order.dailyNumber} atualizado.`, "success", {
        label: "Desfazer",
        run: () => {
          void move({ ...order, status }, order.status);
        },
      });
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível atualizar.", "error");
    } finally {
      setBusyId(null);
    }
  }

  async function confirmCancel() {
    if (!cancelTarget) return;
    if (!cancelReason.trim()) {
      show("Informe o motivo do cancelamento.", "error");
      return;
    }
    setBusyId(cancelTarget.id);
    try {
      const data = await api<{ order: Order }>(`/api/orders/${cancelTarget.id}/status`, {
        method: "PATCH",
        body: JSON.stringify({ status: "cancelado", cancelReason: cancelReason.trim() }),
      });
      setOrders((prev) => prev.map((o) => (o.id === cancelTarget.id ? data.order : o)));
      setCancelTarget(null);
      setCancelReason("");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível cancelar.", "error");
    } finally {
      setBusyId(null);
    }
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <span className="pill-kicker pill-kicker--butter">
            {establishment ? `${establishment.name} · Painel` : "Painel"}
          </span>
          <h1 className="page-head__title">Pedidos</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Acompanhe o que entrou e mova cada pedido até a entrega.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <ConnectionPill status={wsStatus} />
          <span className="menu-wrap">
            <Button
              variant="ghost"
              size="sm"
              aria-haspopup="menu"
              aria-expanded={headerMenu}
              aria-label="Ações dos pedidos"
              onClick={() => setHeaderMenu(!headerMenu)}
            >
              …
            </Button>
            {headerMenu && (
              <span className="menu-pop menu-pop--down" role="menu">
                <button
                  type="button"
                  role="menuitem"
                  aria-pressed={showDelivered}
                  onClick={() => {
                    setShowDelivered(!showDelivered);
                    setHeaderMenu(false);
                  }}
                >
                  {showDelivered ? "Ocultar entregues/cancelados" : "Mostrar entregues/cancelados"}
                </button>
                <Link role="menuitem" to="/cozinha" onClick={() => setHeaderMenu(false)}>
                  Abrir cozinha <IconArrowRight size={14} />
                </Link>
              </span>
            )}
          </span>
          <Button size="sm" onClick={() => setNewOrderOpen(true)}>
            <IconPlus size={16} />
            Novo pedido
          </Button>
        </div>
      </header>

      {error && (
        <div
          role="alert"
          className="mb-4 p-4 rounded-2xl bg-[var(--guava-soft)] text-[var(--guava-deep)] font-bold text-sm"
        >
          {error}
        </div>
      )}

      {loading ? (
        <CardSkeletonList count={3} />
      ) : (
        <>
          <div className="clean-toolbar">
            <input
              type="search"
              className="search-input"
              placeholder="Buscar pedido, cliente ou mesa"
              aria-label="Buscar pedido, cliente ou mesa"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
            <button
              type="button"
              className={onlyUnpaid ? "chip-filter" : "chip-filter active"}
              aria-pressed={!onlyUnpaid}
              onClick={() => setOnlyUnpaid(false)}
            >
              Todos · {active.length}
            </button>
            <button
              type="button"
              className={onlyUnpaid ? "chip-filter active" : "chip-filter"}
              aria-pressed={onlyUnpaid}
              onClick={() => setOnlyUnpaid(true)}
            >
              Falta receber
            </button>
            {active.length === 0 && (
              <Button size="sm" onClick={() => setNewOrderOpen(true)}>
                Novo pedido
              </Button>
            )}
          </div>
          <div className="orders-board" aria-live="polite">
            {ORDER_COLUMNS.map((col) => {
              const list = active.filter((o) => o.status === col.status);
              return (
                <section
                  key={col.status}
                  className={list.length === 0 ? "orders-col orders-col--empty" : "orders-col"}
                  aria-labelledby={`col-${col.status}`}
                >
                  <div className={`orders-col__head orders-col__head--${col.status}`}>
                    <h2 id={`col-${col.status}`} className="flex items-center gap-2 text-lg m-0">
                      {col.status === "novo" && <IconBell size={18} />}
                      {col.status === "preparando" && <IconFlame size={18} />}
                      {col.status === "pronto" && <IconCheck size={18} />}
                      <span>{col.title}</span>
                    </h2>
                    <span className="orders-col__count tabular-nums">{list.length}</span>
                  </div>

                  <div className="orders-col__list">
                    {list.length === 0 ? (
                      <p className="orders-col__empty">Sem pedidos aqui.</p>
                    ) : (
                      list.map((order) => (
                        <OrderCard
                          key={order.id}
                          order={order}
                          isNew={enteredIds.has(order.id)}
                          busy={busyId === order.id}
                          onMove={(o, s) => void move(o, s)}
                          onPay={setPaymentTarget}
                          onCancel={(o) => {
                            setCancelTarget(o);
                            setCancelReason("");
                          }}
                        />
                      ))
                    )}
                  </div>
                </section>
              );
            })}
          </div>

          {showDelivered && <DeliveredSection orders={delivered} onPay={setPaymentTarget} />}
        </>
      )}

      <Modal
        open={Boolean(cancelTarget)}
        title="Cancelar pedido"
        tone="danger"
        onClose={() => setCancelTarget(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setCancelTarget(null)}>
              Voltar
            </Button>
            <Button
              variant="danger"
              loading={busyId === cancelTarget?.id}
              onClick={() => void confirmCancel()}
            >
              Cancelar pedido
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink-muted)] mb-4">
          O cliente verá o cancelamento na tela de acompanhamento.
        </p>
        <Field id="cancel-reason" label="Motivo do cancelamento">
          <Input
            id="cancel-reason"
            value={cancelReason}
            onChange={(e) => setCancelReason(e.target.value)}
            placeholder="Ex.: item em falta ou cliente desistiu"
            maxLength={140}
          />
        </Field>
      </Modal>
      <CounterOrderSheet
        open={newOrderOpen}
        onClose={() => setNewOrderOpen(false)}
        onCreated={() => void load()}
      />

      <PaymentSheet
        order={paymentTarget}
        onClose={() => {
          setPaymentTarget(null);
          void load();
        }}
        onUpdated={(updated) => {
          if (updated) {
            setPaymentTarget(updated);
            setOrders((prev) => prev.map((o) => (o.id === updated.id ? updated : o)));
          }
          void load();
        }}
      />
    </div>
  );
}
