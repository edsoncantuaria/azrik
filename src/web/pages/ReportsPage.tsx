import { useCallback, useEffect, useState } from "react";
import { formatDateBR } from "../features/orders/order-types";
import { api, ApiError } from "../lib/api";
import { formatBRL, formatDailyNumber, formatMinutes, statusLabel, todayKey } from "../lib/format";
import { Button } from "../ui/Button";
import { useToast } from "../components/Toast";
import { EmptyState } from "../ui/EmptyState";
import { Field, Input } from "../ui/Field";
import { InfoTip } from "../ui/InfoTip";
import { CardSkeletonList } from "../ui/Skeleton";

interface PendingInstallment {
  id: number;
  orderId: number;
  dailyNumber: number;
  customerName: string | null;
  tableName: string | null;
  method: string;
  installmentNumber: number | null;
  installmentsTotal: number | null;
  dueDate: string | null;
  amountCents: number;
}

interface Summary {
  period: { from: string; to: string };
  totalOrders: number;
  revenueCents: number;
  receivedCents: number;
  toReceiveCents: number;
  paidOrdersCount: number;
  avgTicketCents: number;
  avgReadyMinutes: number | null;
  statusCounts: {
    novo: number;
    preparando: number;
    pronto: number;
    entregue: number;
    cancelado: number;
  };
  pendingInstallments: PendingInstallment[];
  topItems: Array<{ name: string; quantity: number; totalCents: number }>;
}

export function ReportsPage() {
  const { show } = useToast();
  const today = todayKey();
  const [from, setFrom] = useState(today);
  const [to, setTo] = useState(today);
  const [data, setData] = useState<Summary | null>(null);
  const [periodOpen, setPeriodOpen] = useState(false);
  const [loading, setLoading] = useState(false);

  const load = useCallback(async () => {
    setLoading(true);
    try {
      const res = await api<Summary>(
        `/api/reports/summary?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`,
      );
      setData(res);
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Não foi possível carregar o relatório.",
        "error",
        { label: "Tentar novamente", run: () => void load() },
      );
    } finally {
      setLoading(false);
    }
  }, [from, to, show]);

  useEffect(() => {
    void load();
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  const maxTopQty = data ? Math.max(1, ...data.topItems.map((i) => i.quantity)) : 1;
  const maxStatusCount = data ? Math.max(1, ...Object.values(data.statusCounts)) : 1;

  return (
    <div>
      <header className="page-head">
        <div>
          <h1 className="page-head__title">Resumo do período</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Pedidos, ticket médio, itens mais vendidos e tempo até ficar pronto.
          </p>
        </div>
      </header>

      <div className="flex flex-wrap items-center gap-3 mb-6">
        <Button variant="ghost" onClick={() => setPeriodOpen((v) => !v)} aria-expanded={periodOpen}>
          Período:{" "}
          {from === to
            ? from === today
              ? "Hoje"
              : formatDateBR(from)
            : `${formatDateBR(from)} – ${formatDateBR(to)}`}
        </Button>
        <a
          className="btn btn--teal"
          href={`/api/reports/export.csv?from=${encodeURIComponent(from)}&to=${encodeURIComponent(to)}`}
        >
          Exportar CSV
        </a>
      </div>
      {periodOpen && (
        <div className="plate p-5 mb-6 flex flex-wrap items-end gap-3">
          <Field id="from" label="De">
            <Input id="from" type="date" value={from} onChange={(e) => setFrom(e.target.value)} />
          </Field>
          <Field id="to" label="Até">
            <Input id="to" type="date" value={to} onChange={(e) => setTo(e.target.value)} />
          </Field>
          <Button loading={loading} onClick={() => void load()}>
            {loading ? "Carregando…" : "Ver relatório"}
          </Button>
        </div>
      )}

      {loading && !data ? (
        <CardSkeletonList count={2} />
      ) : (
        data && (
          <div className="grid gap-5">
            <p className="text-sm text-[var(--ink-muted)]">
              Pedidos <strong className="text-[var(--ink)] tabular-nums">{data.totalOrders}</strong>
              {" · "}Receita (pedidos){" "}
              <strong className="text-[var(--ink)] tabular-nums">
                {formatBRL(data.revenueCents)}
              </strong>{" "}
              <InfoTip
                label="Sobre Receita"
                text="Receita soma o total dos pedidos do período; Recebido soma o que entrou no caixa no período."
              />
              {" · "}Recebido no período{" "}
              <strong className="text-[var(--ink)] tabular-nums">
                {formatBRL(data.receivedCents ?? 0)}
              </strong>
              {" · "}Ticket médio{" "}
              <strong className="text-[var(--ink)] tabular-nums">
                {formatBRL(data.avgTicketCents)}
              </strong>
              {" · "}Tempo médio até pronto{" "}
              <strong className="text-[var(--ink)] tabular-nums">
                {formatMinutes(data.avgReadyMinutes)}
              </strong>
            </p>
            <button
              type="button"
              className="plate p-5 text-left w-full"
              style={{ background: "var(--butter-soft)" }}
              onClick={() =>
                document.getElementById("parcelas-vencer")?.scrollIntoView({ block: "start" })
              }
            >
              <span className="block text-xs font-extrabold text-[var(--ink-muted)] mb-2">
                A receber
              </span>
              <span className="font-display text-2xl sm:text-3xl font-black text-[var(--ink)] tabular-nums">
                {formatBRL(data.toReceiveCents ?? 0)}
              </span>
              <span className="block text-xs font-bold text-[var(--ink-muted)] mt-2">
                Ver parcelas a vencer ↓
              </span>
            </button>

            <section className="plate p-5" id="parcelas-vencer">
              <h2 className="font-display text-xl mb-4">Parcelas a vencer</h2>
              {!data.pendingInstallments || data.pendingInstallments.length === 0 ? (
                <EmptyState
                  title="Nenhuma parcela a vencer"
                  description="Quando houver pagamentos parcelados pendentes, eles aparecem aqui por ordem de vencimento."
                />
              ) : (
                <div className="grid gap-2.5">
                  {data.pendingInstallments.map((item) => (
                    <div
                      key={item.id}
                      className="p-3.5 rounded-xl bg-[var(--bg-tile)] border border-[var(--border-soft)] flex flex-wrap items-center justify-between gap-2 text-sm"
                    >
                      <div>
                        <p className="font-extrabold text-[var(--ink)] tabular-nums">
                          {formatDailyNumber(item.dailyNumber)} ·{" "}
                          {item.tableName || item.customerName || "Balcão"}
                        </p>
                        <p className="text-xs font-bold text-[var(--ink-muted)] tabular-nums">
                          {item.installmentNumber !== null && item.installmentsTotal !== null
                            ? `Parcela ${item.installmentNumber}/${item.installmentsTotal}`
                            : "Parcela"}{" "}
                          · Vencimento {formatDateBR(item.dueDate)}
                        </p>
                      </div>
                      <span className="font-display text-lg font-black tabular-nums text-[var(--ink)]">
                        {formatBRL(item.amountCents)}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </section>

            <div className="grid gap-5 lg:grid-cols-2">
              <section className="plate p-5">
                <h2 className="font-display text-xl mb-4">Por status</h2>
                <div className="grid gap-3">
                  {(["novo", "preparando", "pronto", "entregue", "cancelado"] as const).map((s) => {
                    const count = data.statusCounts[s];
                    const pct = Math.round((count / maxStatusCount) * 100);
                    return (
                      <div key={s} className="grid gap-1">
                        <div className="flex justify-between text-sm font-bold">
                          <span className="text-[var(--ink-muted)]">{statusLabel(s)}</span>
                          <span className="tabular-nums text-[var(--ink)]">{count}</span>
                        </div>
                        <div className="h-2.5 rounded-full bg-[var(--bg-tile-alt)] overflow-hidden">
                          <div
                            className="h-full rounded-full report-bar__fill"
                            style={{
                              width: `${count > 0 ? Math.max(8, pct) : 0}%`,
                              background:
                                s === "cancelado"
                                  ? "var(--guava)"
                                  : s === "novo"
                                    ? "var(--tangerine)"
                                    : "var(--teal)",
                            }}
                          />
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>

              <section className="plate p-5">
                <h2 className="font-display text-xl mb-4">Itens mais vendidos</h2>
                {data.topItems.length === 0 ? (
                  <EmptyState
                    title="Sem vendas no período"
                    description="Nenhum item vendido no período selecionado."
                  />
                ) : (
                  <div className="grid gap-3">
                    {data.topItems.map((item) => {
                      const pct = Math.round((item.quantity / maxTopQty) * 100);
                      return (
                        <div key={item.name} className="grid gap-1">
                          <div className="flex justify-between gap-2 text-sm font-bold">
                            <span className="text-[var(--ink)]">{item.name}</span>
                            <span className="text-[var(--ink-muted)] tabular-nums">
                              {item.quantity} · {formatBRL(item.totalCents)}
                            </span>
                          </div>
                          <div className="h-2.5 rounded-full bg-[var(--bg-tile-alt)] overflow-hidden">
                            <div
                              className="h-full rounded-full bg-[var(--tangerine)] report-bar__fill"
                              style={{ width: `${Math.max(10, pct)}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </section>
            </div>
          </div>
        )
      )}
    </div>
  );
}
