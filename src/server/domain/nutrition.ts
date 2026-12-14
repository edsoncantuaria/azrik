/**
 * Estimativa nutricional local, sem chave paga.
 *
 * Valores por 100 g de preparos comuns, arredondados a partir de tabelas
 * públicas de composição de alimentos (TACO/USDA). São aproximações para
 * referência rápida — não substituem avaliação profissional.
 *
 * Ponto de integração: um provedor de visão (foto → alimentos) pode ser
 * ligado no servidor e devolver os mesmos itens { foodId, grams }; a conta
 * continua aqui, com a chave fora do front.
 */
export interface Food {
  id: string;
  label: string;
  kcalPer100g: number;
  proteinPer100g: number;
  carbsPer100g: number;
  fatPer100g: number;
  typicalGrams: number;
}

export const FOODS: Food[] = [
  {
    id: "arroz-branco",
    label: "Arroz branco cozido",
    kcalPer100g: 128,
    proteinPer100g: 2.5,
    carbsPer100g: 28.1,
    fatPer100g: 0.2,
    typicalGrams: 150,
  },
  {
    id: "feijao-carioca",
    label: "Feijão carioca cozido",
    kcalPer100g: 76,
    proteinPer100g: 4.8,
    carbsPer100g: 13.6,
    fatPer100g: 0.5,
    typicalGrams: 120,
  },
  {
    id: "frango-grelhado",
    label: "Frango grelhado",
    kcalPer100g: 165,
    proteinPer100g: 31,
    carbsPer100g: 0,
    fatPer100g: 3.6,
    typicalGrams: 120,
  },
  {
    id: "carne-moida",
    label: "Carne moída cozida",
    kcalPer100g: 212,
    proteinPer100g: 26,
    carbsPer100g: 0,
    fatPer100g: 11,
    typicalGrams: 100,
  },
  {
    id: "ovo-cozido",
    label: "Ovo cozido",
    kcalPer100g: 146,
    proteinPer100g: 13.3,
    carbsPer100g: 0.6,
    fatPer100g: 9.5,
    typicalGrams: 50,
  },
  {
    id: "batata-frita",
    label: "Batata frita",
    kcalPer100g: 312,
    proteinPer100g: 3.4,
    carbsPer100g: 41,
    fatPer100g: 15,
    typicalGrams: 100,
  },
  {
    id: "batata-cozida",
    label: "Batata cozida",
    kcalPer100g: 52,
    proteinPer100g: 1.2,
    carbsPer100g: 11.9,
    fatPer100g: 0.1,
    typicalGrams: 150,
  },
  {
    id: "macarrao",
    label: "Macarrão cozido",
    kcalPer100g: 158,
    proteinPer100g: 5.8,
    carbsPer100g: 30.9,
    fatPer100g: 0.9,
    typicalGrams: 180,
  },
  {
    id: "salada",
    label: "Salada (alface e tomate)",
    kcalPer100g: 14,
    proteinPer100g: 1,
    carbsPer100g: 3,
    fatPer100g: 0.2,
    typicalGrams: 80,
  },
  {
    id: "queijo-mussarela",
    label: "Queijo mussarela",
    kcalPer100g: 300,
    proteinPer100g: 22,
    carbsPer100g: 2.2,
    fatPer100g: 22,
    typicalGrams: 30,
  },
  {
    id: "pao-frances",
    label: "Pão francês",
    kcalPer100g: 300,
    proteinPer100g: 8,
    carbsPer100g: 58.6,
    fatPer100g: 3.1,
    typicalGrams: 50,
  },
  {
    id: "pizza-mussarela",
    label: "Pizza de mussarela",
    kcalPer100g: 266,
    proteinPer100g: 11,
    carbsPer100g: 33,
    fatPer100g: 10,
    typicalGrams: 120,
  },
  {
    id: "hamburguer",
    label: "Hambúrguer (sanduíche)",
    kcalPer100g: 250,
    proteinPer100g: 13,
    carbsPer100g: 24,
    fatPer100g: 11,
    typicalGrams: 200,
  },
  {
    id: "farofa",
    label: "Farofa pronta",
    kcalPer100g: 380,
    proteinPer100g: 1.5,
    carbsPer100g: 70,
    fatPer100g: 10,
    typicalGrams: 30,
  },
  {
    id: "banana",
    label: "Banana",
    kcalPer100g: 98,
    proteinPer100g: 1.3,
    carbsPer100g: 26,
    fatPer100g: 0.1,
    typicalGrams: 90,
  },
  {
    id: "maca",
    label: "Maçã",
    kcalPer100g: 56,
    proteinPer100g: 0.3,
    carbsPer100g: 15.2,
    fatPer100g: 0.2,
    typicalGrams: 130,
  },
  {
    id: "acai",
    label: "Açaí com banana e granola",
    kcalPer100g: 170,
    proteinPer100g: 3,
    carbsPer100g: 28,
    fatPer100g: 5,
    typicalGrams: 300,
  },
  {
    id: "iogurte-natural",
    label: "Iogurte natural",
    kcalPer100g: 51,
    proteinPer100g: 4.1,
    carbsPer100g: 1.9,
    fatPer100g: 3,
    typicalGrams: 170,
  },
  {
    id: "leite-integral",
    label: "Leite integral",
    kcalPer100g: 58,
    proteinPer100g: 3.2,
    carbsPer100g: 4.7,
    fatPer100g: 3.3,
    typicalGrams: 200,
  },
  {
    id: "brigadeiro",
    label: "Brigadeiro",
    kcalPer100g: 400,
    proteinPer100g: 5,
    carbsPer100g: 60,
    fatPer100g: 15,
    typicalGrams: 20,
  },
  {
    id: "suco-laranja",
    label: "Suco de laranja",
    kcalPer100g: 45,
    proteinPer100g: 0.7,
    carbsPer100g: 10.4,
    fatPer100g: 0.2,
    typicalGrams: 200,
  },
  {
    id: "refrigerante-cola",
    label: "Refrigerante de cola",
    kcalPer100g: 42,
    proteinPer100g: 0,
    carbsPer100g: 10.6,
    fatPer100g: 0,
    typicalGrams: 350,
  },
];

const byId = new Map(FOODS.map((f) => [f.id, f]));

export interface NutritionItemInput {
  foodId: string;
  grams: number;
}

export interface NutritionEstimate {
  kcal: number;
  kcalMin: number;
  kcalMax: number;
  proteinGrams: number;
  carbsGrams: number;
  fatGrams: number;
  items: Array<{
    foodId: string;
    label: string;
    grams: number;
    kcal: number;
    proteinGrams: number;
    carbsGrams: number;
    fatGrams: number;
  }>;
}

const round1 = (n: number) => Math.round(n * 10) / 10;

export function estimateNutrition(inputs: NutritionItemInput[]): NutritionEstimate {
  const items = inputs.map((input) => {
    const food = byId.get(input.foodId);
    if (!food) throw new Error(`Alimento desconhecido: ${input.foodId}`);
    const factor = input.grams / 100;
    return {
      foodId: food.id,
      label: food.label,
      grams: input.grams,
      kcal: Math.round(food.kcalPer100g * factor),
      proteinGrams: round1(food.proteinPer100g * factor),
      carbsGrams: round1(food.carbsPer100g * factor),
      fatGrams: round1(food.fatPer100g * factor),
    };
  });
  const kcal = items.reduce((s, i) => s + i.kcal, 0);
  return {
    kcal,
    kcalMin: Math.round(kcal * 0.8),
    kcalMax: Math.round(kcal * 1.2),
    proteinGrams: round1(items.reduce((s, i) => s + i.proteinGrams, 0)),
    carbsGrams: round1(items.reduce((s, i) => s + i.carbsGrams, 0)),
    fatGrams: round1(items.reduce((s, i) => s + i.fatGrams, 0)),
    items,
  };
}
