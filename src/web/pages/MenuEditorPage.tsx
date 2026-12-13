import { FormEvent, useCallback, useEffect, useState } from "react";
import { Modal } from "../components/Modal";
import { useToast } from "../components/Toast";
import { CategoryCard } from "../features/editor/CategoryCard";
import type { EditorCategory, EditorItem } from "../features/editor/editor-types";
import { ItemEditorModal } from "../features/editor/ItemEditorModal";
import { api, ApiError } from "../lib/api";
import { useAuth } from "../lib/auth";
import { useReducedMotion, withViewTransition } from "../lib/motion";
import { Button } from "../ui/Button";
import { EmptyState } from "../ui/EmptyState";
import { Field, Input } from "../ui/Field";
import { IconArrowRight, IconPlus } from "../ui/Icons";
import { CardSkeletonList } from "../ui/Skeleton";

export function MenuEditorPage() {
  const { establishment } = useAuth();
  const { show } = useToast();
  const reduced = useReducedMotion();
  const [categories, setCategories] = useState<EditorCategory[]>([]);
  const [loading, setLoading] = useState(true);
  const [newCat, setNewCat] = useState("");
  const [newCatOpen, setNewCatOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<EditorItem | null>(null);
  const [deleteItem, setDeleteItem] = useState<EditorItem | null>(null);
  const [deleteCategory, setDeleteCategory] = useState<EditorCategory | null>(null);

  const load = useCallback(async () => {
    try {
      const data = await api<{ categories: EditorCategory[] }>("/api/menu");
      setCategories(data.categories);
    } catch (err) {
      show(
        err instanceof ApiError ? err.message : "Não foi possível carregar o cardápio.",
        "error",
        { label: "Tentar novamente", run: () => void load() },
      );
    } finally {
      setLoading(false);
    }
  }, [show]);

  useEffect(() => {
    void load();
  }, [load]);

  async function addCategory(e: FormEvent) {
    e.preventDefault();
    if (!newCat.trim()) return;
    try {
      await api("/api/categories", {
        method: "POST",
        body: JSON.stringify({ name: newCat.trim() }),
      });
      setNewCat("");
      setNewCatOpen(false);
      await load();
      show("Categoria adicionada.", "success");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Erro ao criar categoria.", "error");
    }
  }

  async function moveCategory(cat: EditorCategory, dir: -1 | 1) {
    const ids = categories.map((c) => c.id);
    const idx = ids.indexOf(cat.id);
    const swap = idx + dir;
    if (idx < 0 || swap < 0 || swap >= ids.length) return;
    [ids[idx], ids[swap]] = [ids[swap]!, ids[idx]!];
    await api("/api/categories/reorder", {
      method: "POST",
      body: JSON.stringify({ orderedIds: ids }),
    });
    withViewTransition(() => void load(), reduced);
  }

  async function moveItem(cat: EditorCategory, item: EditorItem, dir: -1 | 1) {
    const ids = cat.items.map((i) => i.id);
    const idx = ids.indexOf(item.id);
    const swap = idx + dir;
    if (idx < 0 || swap < 0 || swap >= ids.length) return;
    [ids[idx], ids[swap]] = [ids[swap]!, ids[idx]!];
    await api(`/api/categories/${cat.id}/items/reorder`, {
      method: "POST",
      body: JSON.stringify({ orderedIds: ids }),
    });
    withViewTransition(() => void load(), reduced);
  }

  async function createItem(categoryId: number) {
    try {
      await api(`/api/categories/${categoryId}/items`, {
        method: "POST",
        body: JSON.stringify({
          categoryId,
          name: "Novo item",
          description: "",
          priceCents: 0,
          tags: [],
          available: true,
        }),
      });
      await load();
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Erro ao criar item.", "error");
    }
  }

  async function toggleAvailable(item: EditorItem) {
    try {
      await api(`/api/items/${item.id}`, {
        method: "PATCH",
        body: JSON.stringify({ available: !item.available }),
      });
      await load();
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Erro ao atualizar.", "error");
    }
  }

  async function confirmDeleteItem() {
    if (!deleteItem) return;
    try {
      await api(`/api/items/${deleteItem.id}`, { method: "DELETE" });
      setDeleteItem(null);
      await load();
      show("Item removido.", "success");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Erro ao remover.", "error");
    }
  }

  async function confirmDeleteCategory() {
    if (!deleteCategory) return;
    try {
      await api(`/api/categories/${deleteCategory.id}`, { method: "DELETE" });
      setDeleteCategory(null);
      await load();
      show("Categoria removida.", "success");
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Erro ao remover.", "error");
    }
  }

  return (
    <div>
      <header className="page-head">
        <div>
          <span className="pill-kicker pill-kicker--butter">
            {establishment ? `${establishment.name} · Cardápio` : "Cardápio"}
          </span>
          <h1 className="page-head__title">Editor do cardápio</h1>
          <p className="text-sm text-[var(--ink-muted)]">
            Organize categorias, itens, opções e fotos. O que você esconder some do cliente.
          </p>
        </div>
        <Button size="sm" onClick={() => setNewCatOpen(true)}>
          <IconPlus size={16} />
          Nova categoria
        </Button>
        {establishment && (
          <a
            href={`/c/${encodeURIComponent(establishment.slug)}`}
            target="_blank"
            rel="noreferrer"
            className="btn btn--teal btn--sm"
          >
            Ver como cliente
            <IconArrowRight size={16} />
          </a>
        )}
      </header>

      {loading ? (
        <CardSkeletonList count={3} />
      ) : categories.length === 0 ? (
        <EmptyState
          title="Cardápio vazio"
          description="Crie a primeira categoria para começar a montar o cardápio."
        />
      ) : (
        categories.map((cat, idx) => (
          <CategoryCard
            key={cat.id}
            category={cat}
            isFirst={idx === 0}
            isLast={idx === categories.length - 1}
            onMoveCategory={(c, d) => void moveCategory(c, d)}
            onCreateItem={(id) => void createItem(id)}
            onDeleteCategory={setDeleteCategory}
            onMoveItem={(c, i, d) => void moveItem(c, i, d)}
            onToggleAvailable={(i) => void toggleAvailable(i)}
            onEditItem={setEditingItem}
            onDeleteItem={setDeleteItem}
          />
        ))
      )}

      {editingItem && (
        <ItemEditorModal
          item={editingItem}
          categories={categories}
          onClose={() => setEditingItem(null)}
          onSaved={async () => {
            await load();
            setEditingItem(null);
          }}
        />
      )}

      <Modal
        open={newCatOpen}
        title="Nova categoria"
        onClose={() => setNewCatOpen(false)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setNewCatOpen(false)}>
              Voltar
            </Button>
            <Button type="submit" form="nova-categoria">
              Adicionar categoria
            </Button>
          </>
        }
      >
        <form id="nova-categoria" onSubmit={addCategory} className="grid gap-4">
          <Field id="newCat" label="Nova categoria">
            <Input
              id="newCat"
              value={newCat}
              onChange={(e) => setNewCat(e.target.value)}
              placeholder="Ex.: Bebidas"
              maxLength={60}
            />
          </Field>
        </form>
      </Modal>
      <Modal
        open={Boolean(deleteItem)}
        title="Remover item"
        tone="danger"
        onClose={() => setDeleteItem(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setDeleteItem(null)}>
              Voltar
            </Button>
            <Button variant="danger" onClick={() => void confirmDeleteItem()}>
              Remover
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink-muted)]">
          O item <strong className="text-[var(--ink)]">{deleteItem?.name}</strong> será removido do
          cardápio.
        </p>
      </Modal>

      <Modal
        open={Boolean(deleteCategory)}
        title="Remover categoria"
        tone="danger"
        onClose={() => setDeleteCategory(null)}
        actions={
          <>
            <Button variant="ghost" onClick={() => setDeleteCategory(null)}>
              Voltar
            </Button>
            <Button variant="danger" onClick={() => void confirmDeleteCategory()}>
              Remover
            </Button>
          </>
        }
      >
        <p className="text-sm text-[var(--ink-muted)]">
          A categoria <strong className="text-[var(--ink)]">{deleteCategory?.name}</strong> e os
          itens dela serão removidos.
        </p>
      </Modal>
    </div>
  );
}
