import { useEffect, useMemo, useRef, useState } from "react";
import { Link } from "react-router-dom";
import { BrandMark } from "../components/Brand";
import { useToast } from "../components/Toast";
import { api, ApiError } from "../lib/api";
import { Button } from "../ui/Button";
import { Field, Input } from "../ui/Field";
import { InfoTip } from "../ui/InfoTip";
import { CardSkeletonList } from "../ui/Skeleton";

interface Food {
  id: string;
  label: string;
  kcalPer100g: number;
  typicalGrams: number;
}

interface Estimate {
  kcal: number;
  kcalMin: number;
  kcalMax: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  items: Array<{ foodId: string; label: string; grams: number; kcal: number }>;
}

interface DayEntry {
  at: string;
  kcal: number;
  label: string;
}

function todayKey(): string {
  const d = new Date();
  return `azrik-calorias-${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(
    d.getDate(),
  ).padStart(2, "0")}`;
}

function loadDay(): DayEntry[] {
  try {
    const raw = localStorage.getItem(todayKey());
    const parsed = raw ? (JSON.parse(raw) as DayEntry[]) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch {
    return [];
  }
}

export function CaloriesPage() {
  const { show } = useToast();
  const [foods, setFoods] = useState<Food[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selected, setSelected] = useState<Map<string, number>>(new Map());
  const [photoUrl, setPhotoUrl] = useState<string | null>(null);
  const [estimate, setEstimate] = useState<Estimate | null>(null);
  const [estimating, setEstimating] = useState(false);
  const [day, setDay] = useState<DayEntry[]>(() => loadDay());
  const fileRef = useRef<HTMLInputElement>(null);

  useEffect(() => {
    let alive = true;
    (async () => {
      try {
        const data = await api<{ foods: Food[] }>("/api/public/nutrition/foods");
        if (alive) setFoods(data.foods);
      } catch (err) {
        if (alive) {
          show(
            err instanceof ApiError ? err.message : "Não foi possível carregar os alimentos.",
            "error",
          );
        }
      } finally {
        if (alive) setLoading(false);
      }
    })();
    return () => {
      alive = false;
    };
  }, [show]);

  useEffect(() => {
    return () => {
      if (photoUrl) URL.revokeObjectURL(photoUrl);
    };
  }, [photoUrl]);

  const visibleFoods = useMemo(() => {
    const q = search
      .trim()
      .toLowerCase()
      .normalize("NFD")
      .replace(/[\u0300-\u036f]/g, "");
    if (!q) return foods;
    return foods.filter((f) =>
      f.label
        .toLowerCase()
        .normalize("NFD")
        .replace(/[\u0300-\u036f]/g, "")
        .includes(q),
    );
  }, [foods, search]);

  const dayTotal = day.reduce((s, e) => s + e.kcal, 0);

  function toggleFood(food: Food) {
    setEstimate(null);
    setSelected((prev) => {
      const next = new Map(prev);
      if (next.has(food.id)) next.delete(food.id);
      else next.set(food.id, food.typicalGrams);
      return next;
    });
  }

  function setGrams(foodId: string, grams: number) {
    setEstimate(null);
    setSelected((prev) => {
      const next = new Map(prev);
      next.set(foodId, Math.min(1500, Math.max(5, Math.round(grams) || 5)));
      return next;
    });
  }

  async function runEstimate() {
    setEstimating(true);
    try {
      const data = await api<{ estimate: Estimate }>("/api/public/nutrition/estimate", {
        method: "POST",
        body: JSON.stringify({
          items: [...selected.entries()].map(([foodId, grams]) => ({ foodId, grams })),
        }),
      });
      setEstimate(data.estimate);
    } catch (err) {
      show(err instanceof ApiError ? err.message : "Não foi possível estimar.", "error");
    } finally {
      setEstimating(false);
    }
  }

  function saveToDay() {
    if (!estimate) return;
    const entry: DayEntry = {
      at: new Date().toISOString(),
      kcal: estimate.kcal,
      label: estimate.items.map((i) => i.label).join(", "),
    };
    const next = [entry, ...day];
    setDay(next);
    try {
      localStorage.setItem(todayKey(), JSON.stringify(next));
    } catch {
      /* armazenamento indisponível: fica só na tela */
    }
    show("Estimativa salva no dia.", "success");
  }

  function clearDay() {
    setDay([]);
    try {
      localStorage.removeItem(todayKey());
    } catch {
      /* ignore */
    }
  }

  const macroTotal = estimate
    ? estimate.proteinGrams * 4 + estimate.carbsGrams * 4 + estimate.fatGrams * 9
    : 0;
  const macroPct = (grams: number, perGram: number) =>
    macroTotal > 0 ? Math.round(((grams * perGram) / macroTotal) * 100) : 0;

  return (
    <div className="cal-page">
      <div className="awning-top-bar" aria-hidden="true" />
      <header className="cal-hero">
        <div className="wrap cal-hero__inner">
          <Link to="/" aria-label="Voltar ao início">
            <BrandMark tone="light" size={50} />
          </Link>
          <div>
            <span className="pill-kicker pill-kicker--butter">Estimativa local</span>
            <h1 className="cal-hero__title">Calorias do prato</h1>
            <p className="cal-hero__meta">
              Foto, alimentos e porção: a conta roda na tabela da casa, sem enviar a foto.
            </p>
          </div>
        </div>
      </header>

      <main id="conteudo" className="wrap cal-layout">
        <section className="plate p-5 grid gap-4" aria-labelledby="cal-foto">
          <div className="flex items-center gap-2">
            <h2 id="cal-foto" className="font-display text-xl m-0">
              1 · Foto do prato
            </h2>
            <InfoTip
              label="Sobre a foto e a estimativa"
              text="A foto fica neste aparelho e serve de referência visual. A estimativa usa os alimentos e as porções confirmados abaixo, com faixa de ±20%. Não substitui avaliação de profissional de saúde."
            />
          </div>
          {photoUrl ? (
            <figure className="cal-photo">
              <img src={photoUrl} alt="Foto do prato escolhido" />
            </figure>
          ) : (
            <div className="cal-photo cal-photo--empty" aria-hidden="true">
              <span>Sem foto ainda</span>
            </div>
          )}
          <div className="flex flex-wrap gap-2">
            <Button variant="teal" size="sm" onClick={() => fileRef.current?.click()}>
              {photoUrl ? "Trocar foto" : "Tirar ou escolher foto"}
            </Button>
            {photoUrl && (
              <Button variant="ghost" size="sm" onClick={() => setPhotoUrl(null)}>
                Remover
              </Button>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/*"
            capture="environment"
            hidden
            aria-label="Foto do prato"
            onChange={(e) => {
              const file = e.target.files?.[0];
              if (file) setPhotoUrl(URL.createObjectURL(file));
              e.target.value = "";
            }}
          />
        </section>

        <section className="plate p-5 grid gap-4" aria-labelledby="cal-alimentos">
          <h2 id="cal-alimentos" className="font-display text-xl m-0">
            2 · Alimentos e porção
          </h2>
          <Field id="cal-search" label="Buscar alimento">
            <Input
              id="cal-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Ex.: arroz, frango, pizza"
            />
          </Field>
          {loading ? (
            <CardSkeletonList count={2} />
          ) : (
            <div className="cal-chips" role="group" aria-label="Alimentos">
              {visibleFoods.map((food) => (
                <button
                  key={food.id}
                  type="button"
                  className={`cal-chip ${selected.has(food.id) ? "is-active" : ""}`}
                  aria-pressed={selected.has(food.id)}
                  onClick={() => toggleFood(food)}
                >
                  {food.label}
                  <span className="tabular-nums">{food.kcalPer100g} kcal/100 g</span>
                </button>
              ))}
              {visibleFoods.length === 0 && (
                <p className="text-sm text-[var(--ink-muted)]">Nenhum alimento com esse nome.</p>
              )}
            </div>
          )}

          {selected.size > 0 && (
            <div className="grid gap-2">
              {[...selected.entries()].map(([foodId, grams]) => {
                const food = foods.find((f) => f.id === foodId);
                if (!food) return null;
                return (
                  <div key={foodId} className="cal-portion">
                    <span className="font-bold text-[var(--ink)]">{food.label}</span>
                    <span className="cal-stepper">
                      <button
                        type="button"
                        aria-label={`Diminuir porção de ${food.label}`}
                        onClick={() => setGrams(foodId, grams - 10)}
                      >
                        −
                      </button>
                      <span className="tabular-nums">{grams} g</span>
                      <button
                        type="button"
                        aria-label={`Aumentar porção de ${food.label}`}
                        onClick={() => setGrams(foodId, grams + 10)}
                      >
                        +
                      </button>
                    </span>
                  </div>
                );
              })}
            </div>
          )}

          <Button
            fullWidth
            loading={estimating}
            disabled={selected.size === 0}
            onClick={() => void runEstimate()}
          >
            Estimar calorias
          </Button>
        </section>

        {estimate && (
          <section className="plate plate--accent p-5 grid gap-4" aria-live="polite">
            <div>
              <span className="pill-kicker pill-kicker--teal">Estimativa</span>
              <p className="cal-kcal tabular-nums">
                {estimate.kcal} <span>kcal</span>
              </p>
              <p className="text-sm font-bold text-[var(--ink-muted)] tabular-nums">
                Faixa provável: {estimate.kcalMin}–{estimate.kcalMax} kcal (±20%)
              </p>
            </div>
            <div className="grid gap-2">
              {(
                [
                  ["Proteína", estimate.proteinGrams, macroPct(estimate.proteinGrams, 4)],
                  ["Carboidrato", estimate.carbsGrams, macroPct(estimate.carbsGrams, 4)],
                  ["Gordura", estimate.fatGrams, macroPct(estimate.fatGrams, 9)],
                ] as const
              ).map(([label, grams, pct]) => (
                <div key={label} className="cal-macro">
                  <span className="font-bold text-sm">{label}</span>
                  <span className="cal-macro__bar" aria-hidden="true">
                    <span style={{ width: `${pct}%` }} />
                  </span>
                  <span className="tabular-nums text-sm font-extrabold">
                    {grams} g · {pct}%
                  </span>
                </div>
              ))}
            </div>
            <ul className="cal-breakdown">
              {estimate.items.map((item) => (
                <li key={item.foodId}>
                  <span>
                    {item.label} · {item.grams} g
                  </span>
                  <strong className="tabular-nums">{item.kcal} kcal</strong>
                </li>
              ))}
            </ul>
            <Button variant="teal" fullWidth onClick={saveToDay}>
              Salvar no dia
            </Button>
          </section>
        )}

        <section className="plate p-5 grid gap-3" aria-labelledby="cal-dia">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 id="cal-dia" className="font-display text-xl m-0">
              Hoje
            </h2>
            <p className="font-display text-2xl font-black text-[var(--vinho)] tabular-nums">
              {dayTotal} kcal
            </p>
          </div>
          {day.length === 0 ? (
            <p className="text-sm text-[var(--ink-muted)]">
              Nenhuma estimativa salva hoje. O histórico fica neste aparelho.
            </p>
          ) : (
            <>
              <ul className="cal-breakdown">
                {day.map((entry, idx) => (
                  <li key={`${entry.at}-${idx}`}>
                    <span>
                      {new Date(entry.at).toLocaleTimeString("pt-BR", {
                        hour: "2-digit",
                        minute: "2-digit",
                      })}{" "}
                      · {entry.label}
                    </span>
                    <strong className="tabular-nums">{entry.kcal} kcal</strong>
                  </li>
                ))}
              </ul>
              <Button variant="ghost" size="sm" onClick={clearDay}>
                Limpar o dia
              </Button>
            </>
          )}
        </section>
      </main>
    </div>
  );
}
