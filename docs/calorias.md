# Calorias do prato — estimativa local e integração de visão

Página pública: `/calorias` (link também no cardápio público). Funciona no
celular como PWA do Azrik (manifest + service worker já existentes).

## Como funciona hoje (sem gasto)

1. A foto é escolhida/tirada no aparelho e **não sai dele** — serve de
   referência visual para montar o prato.
2. A pessoa confirma os alimentos e ajusta a porção em gramas.
3. `POST /api/public/nutrition/estimate` calcula kcal e macros sobre a
   tabela local (`src/server/domain/nutrition.ts`, valores por 100 g de
   preparos comuns, arredondados de tabelas públicas TACO/USDA), com faixa
   de ±20% e aviso de estimativa. Rota com rate limit.
4. O histórico do dia fica no aparelho (`localStorage`), sem conta.

## Ligar um provedor de visão depois

- A chave fica **só no servidor** (variável de ambiente), nunca no front.
- O provedor recebe a foto no servidor e devolve itens no mesmo formato
  `{ foodId, grams }`; a conta continua em `estimateNutrition`, então o
  resultado segue auditável e com a mesma faixa de incerteza.
- `AZRIK_NUTRITION_PROVIDER` marca o provedor pretendido; enquanto não
  houver integração configurada, a API responde `provider: "local"` e avisa
  que a estimativa local foi aplicada — nada é fingido.
- Antes de ligar: definir teto de custo por foto/dia e limite por
  IP/dispositivo na rota de upload da foto.
