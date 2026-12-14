import { afterEach, beforeEach, describe, expect, it } from "vitest";
import { estimateNutrition } from "../src/server/domain/nutrition.js";
import { cleanupTestApp, makeTestApp } from "./helpers.js";

describe("estimativa de calorias (tabela local)", () => {
  it("soma itens, macros e faixa de ±20%", () => {
    const est = estimateNutrition([
      { foodId: "arroz-branco", grams: 150 },
      { foodId: "frango-grelhado", grams: 100 },
    ]);
    // 128*1.5=192 + 165 = 357
    expect(est.kcal).toBe(357);
    expect(est.kcalMin).toBe(Math.round(357 * 0.8));
    expect(est.kcalMax).toBe(Math.round(357 * 1.2));
    expect(est.proteinGrams).toBeCloseTo(2.5 * 1.5 + 31, 1);
    expect(est.items).toHaveLength(2);
  });

  it("recusa alimento desconhecido", () => {
    expect(() => estimateNutrition([{ foodId: "nada", grams: 100 }])).toThrow(
      /Alimento desconhecido/,
    );
  });
});

describe("API de calorias", () => {
  let ctx: Awaited<ReturnType<typeof makeTestApp>>;

  beforeEach(async () => {
    ctx = await makeTestApp();
  });

  afterEach(async () => {
    await cleanupTestApp(ctx);
  });

  it("lista alimentos e estima sem chave, com aviso de estimativa", async () => {
    const foods = await ctx.app.inject({ method: "GET", url: "/api/public/nutrition/foods" });
    expect(foods.statusCode).toBe(200);
    expect(foods.json().foods.length).toBeGreaterThan(15);

    const res = await ctx.app.inject({
      method: "POST",
      url: "/api/public/nutrition/estimate",
      payload: { items: [{ foodId: "feijao-carioca", grams: 120 }] },
    });
    expect(res.statusCode).toBe(200);
    const body = res.json();
    expect(body.provider).toBe("local");
    expect(body.estimate.kcal).toBe(91);
    expect(body.disclaimer).toMatch(/aproximado/);
  });

  it("valida porção e alimento", async () => {
    const badGrams = await ctx.app.inject({
      method: "POST",
      url: "/api/public/nutrition/estimate",
      payload: { items: [{ foodId: "arroz-branco", grams: 2 }] },
    });
    expect(badGrams.statusCode).toBe(400);

    const badFood = await ctx.app.inject({
      method: "POST",
      url: "/api/public/nutrition/estimate",
      payload: { items: [{ foodId: "inexistente", grams: 100 }] },
    });
    expect(badFood.statusCode).toBe(400);
    expect(badFood.json().message).toMatch(/desconhecido/);
  });
});
