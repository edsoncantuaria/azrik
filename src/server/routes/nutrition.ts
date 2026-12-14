import type { FastifyInstance } from "fastify";
import { z } from "zod";
import { badRequest } from "../lib/errors.js";
import { FOODS, estimateNutrition } from "../domain/nutrition.js";

const estimateSchema = z.object({
  items: z
    .array(
      z.object({
        foodId: z.string().trim().min(1).max(60),
        grams: z.number().int().min(5).max(1500),
      }),
    )
    .min(1)
    .max(20),
});

/**
 * Estimativa de calorias sem chave paga: a foto fica no aparelho, a pessoa
 * confirma os alimentos e as porções, e a conta roda no servidor sobre a
 * tabela local. Um provedor de visão pode ser ligado aqui (chave só no
 * servidor) devolvendo os mesmos itens; sem ele, nada é enviado para fora.
 */
export function registerNutritionRoutes(app: FastifyInstance): void {
  app.get("/api/public/nutrition/foods", async () => ({ foods: FOODS }));

  app.post(
    "/api/public/nutrition/estimate",
    {
      config: {
        rateLimit: { max: app.deps.config.orderRateLimitPerMinute, timeWindow: "1 minute" },
      },
    },
    async (req) => {
      const body = estimateSchema.parse(req.body);
      let estimate;
      try {
        estimate = estimateNutrition(body.items);
      } catch (err) {
        throw badRequest(err instanceof Error ? err.message : "Alimento desconhecido.");
      }
      const provider = app.deps.config.nutritionProvider;
      return {
        estimate,
        provider: "local",
        note:
          provider === "local"
            ? "Estimativa local pela tabela de alimentos; a foto não sai do aparelho."
            : "Provedor de visão não configurado neste ambiente; estimativa local aplicada.",
        disclaimer:
          "Valor aproximado (faixa de ±20%). Não substitui avaliação de profissional de saúde.",
      };
    },
  );
}
