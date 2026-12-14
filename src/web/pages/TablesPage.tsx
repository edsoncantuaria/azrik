import { FormEvent, useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import { TableAccountModal } from "../features/tables/TableAccountModal";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { formatBRL } from "../lib/format";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { Field, Input } from "../ui/Field";
import { IconArrowRight, IconPlus, IconPrinter } from "../ui/Icons";
import { CardSkeletonList } from "../ui/Skeleton";

interface Table {
  id: number;
  name: string;
  code: string;
  active: boolean;
  url: string;
  openOrdersCount?: number;
  openTotalCents?: number;
}

export function TablesPage() {
  const { establishment } = useAuth();
  const { show } = useToast();
  const [tables, setTables] = useState<Table[]>([]);
  const [loading, setLoading] = useState(true);
  const [name, setName] = useState("");
  const [deleteTarget, setDeleteTarget] = useState<Table | null>(null);
  const [accountTarget, setAccountTarget] = useState<Table | null>(null);
  const [newTableOpen, setNewTableOpen] = useState(false);
  const [menuTableId, setMenuTableId] = useState<number | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ tables: Table[] }>("/api/tables");
      setTables(data.tables);
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível carregar as mesas.", "error", {
        label: "Tentar novamente",
        run: () => void load(),
      });
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => {
    void load();
  }, [load]);

  async function create(e: FormEvent) {
    e.preventDefault();
    try {
      await api("/api/tables", { method: "POST", body: JSON.stringify({ name }) });
      setName("");
      setNewTableOpen(false);
      await load();
      show("Mesa criada.", "success");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível criar a mesa.", "error");
    }
  }

  async function remove() {
    if (!deleteTarget) return;
    try {
      await api(`/api/tables/${deleteTarget.id}`, { method: "DELETE" });
      setDeleteTarget(null);
      await load();
      show("Mesa removida.", "success");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível remover.", "error");
    }
  }

  async function regen(table: Table) {
    try {
      await api(`/api/tables/${table.id}/regenerate-code`, { method: "POST", body: "{}" });
      await load();
      show("Código do QR renovado.", "success");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível renovar.", "error");
    }
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <span className="pill-kicker pill-kicker--butter">Salão</span>
          <h1 className="page-head__title">Mesas e QR</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Cada mesa tem um código próprio. Imprima e coloque no salão.
          </p>
        </div>
        <div className="flex flex-wrap gap-3">
          {establishment && (
            <a
              className="btn btn--teal btn--sm"
              href={`/c/${encodeURIComponent(establishment.slug)}`}
              target="_blank"
              rel="noreferrer"
            >
              Abrir cardápio geral
              <IconArrowRight size={16} />
            </a>
          )}
          <Button size="sm" onClick={() => setNewTableOpen(true)}>
            <IconPlus size={16} />
            Nova mesa
          </Button>
          <Link className="btn btn--teal btn--sm" to="/painel/mesas/imprimir">
            <IconPrinter size={16} />
            Imprimir QRs
          </Link>
        </div>
      </header>

      {!loading && establishment && (
        <article className="plate plate--accent p-5 mb-4 flex flex-wrap items-center gap-5">
          <img
            src="/api/establishment/qr.svg"
            alt="QR da casa para retirada"
            width={132}
            height={132}
            className="w-[132px] h-[132px] rounded-2xl border border-[var(--border-soft)]"
          />
          <div className="min-w-[220px] flex-1">
            <span className="pill-kicker pill-kicker--teal">Retirada</span>
            <h2 className="font-display text-2xl text-[var(--ink)] mt-2">QR da casa</h2>
            <p className="text-sm text-[var(--ink-muted)] mt-1">
              Para balcão, vitrine e redes sociais: o pedido entra como retirada, com nome na
              comanda.
            </p>
            <a
              className="btn btn--teal btn--sm mt-3"
              href={`/c/${encodeURIComponent(establishment.slug)}`}
              target="_blank"
              rel="noreferrer"
            >
              Abrir cardápio de retirada
              <IconArrowRight size={16} />
            </a>
          </div>
        </article>
      )}

      {loading ? (
        <CardSkeletonList count={3} />
      ) : tables.length === 0 ? (
        <EmptyState
          title="Nenhuma mesa cadastrada"
          description="Crie a primeira mesa para gerar o QR do salão ou do balcão."
        />
      ) : (
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {tables.map((table) => (
            <article key={table.id} className="plate p-5 grid gap-4">
              <div>
                <h2 className="font-display text-xl text-[var(--ink)]">{table.name}</h2>
                <p className="text-xs font-extrabold mt-1 tabular-nums">
                  {(table.openOrdersCount ?? 0) > 0 ? (
                    <span className="text-[var(--teal-deep)]">
                      Em aberto: {formatBRL(table.openTotalCents ?? 0)} · {table.openOrdersCount}{" "}
                      {table.openOrdersCount === 1 ? "pedido" : "pedidos"}
                    </span>
                  ) : (
                    <span className="text-[var(--ink-muted)]">Conta zerada</span>
                  )}
                </p>
                <p className="text-xs text-[var(--ink-muted)] mt-1 break-all">{table.url}</p>
              </div>
              <div className="p-4 rounded-2xl bg-[var(--bg-tile)] border border-[var(--border-soft)] grid place-items-center">
                <img
                  src={`/api/tables/${table.id}/qr.svg`}
                  alt={`QR da ${table.name}`}
                  width={156}
                  height={156}
                  className="w-[156px] h-[156px]"
                />
              </div>
              <div className="flex flex-wrap items-center gap-2">
                <Button variant="butter" size="sm" onClick={() => setAccountTarget(table)}>
                  Ver conta
                </Button>
                <span className="menu-wrap">
                  <Button
                    variant="ghost"
                    size="sm"
                    aria-haspopup="menu"
                    aria-expanded={menuTableId === table.id}
                    aria-label="Mais ações da mesa"
                    onClick={() => setMenuTableId(menuTableId === table.id ? null : table.id)}
                  >
                    …
                  </Button>
                  {menuTableId === table.id && (
                    <span className="menu-pop" role="menu">
                      <a
                        role="menuitem"
                        href={table.url}
                        target="_blank"
                        rel="noreferrer"
                        onClick={() => setMenuTableId(null)}
                      >
                        Abrir
                      </a>
                      <button
                        type="button"
                        role="menuitem"
                        onClick={() => {
                          setMenuTableId(null);
                          void regen(table);
                        }}
                      >
                        Novo código
                      </button>
                      <button
                        type="button"
                        role="menuitem"
                        className="danger"
                        onClick={() => {
                          setMenuTableId(null);
                          setDeleteTarget(table);
                        }}
                      >
                        Remover
                      </button>
                    </span>
                  )}
                </span>
              </div>
            </article>
          ))}
        </div>
      )}

      <Modal
        open={Boolean(deleteTarget)}
        title="Remover mesa"
        tone="danger"
        onClose={() => setDeleteTarget(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setDeleteTarget(null)}>
              Voltar
            </Button>
            <Button variant="danger" onClick={() => void remove()}>
              Remover
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink-muted)]">
          A mesa <strong className="text-[var(--ink)]">{deleteTarget?.name}</strong> será removida.
          O QR antigo deixará de funcionar.
        </p>
      </Modal>
      <Modal
        open={newTableOpen}
        title="Nova mesa"
        onClose={() => setNewTableOpen(false)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setNewTableOpen(false)}>
              Voltar
            </Button>
            <Button type="submit" form="nova-mesa">
              Adicionar mesa
            </Button>
          </>
        }
      >
        <form id="nova-mesa" onSubmit={create} className="grid gap-4">
          <Field id="tableName" label="Nova mesa">
            <Input
              id="tableName"
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="Ex.: Mesa 09"
              required
              maxLength={40}
            />
          </Field>
        </form>
      </Modal>
      <TableAccountModal
        tableId={accountTarget?.id ?? null}
        tableName={accountTarget?.name ?? ""}
        onClose={() => setAccountTarget(null)}
        onChanged={() => void load()}
      />
    </div>
  );
}
