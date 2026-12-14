# Reservas com lista de espera no WhatsApp

Página pública: `/c/:slug/reservar` (link no cardápio). Painel da casa:
`/painel/reservas`.

## O que roda hoje (sem credencial, sem gasto)

- Capacidade de lugares por horário (11h–13h e 18h–22h), configurável no
  painel. A conferência de capacidade acontece dentro da transação que cria
  a reserva: sem overbooking.
- Horário lotado → lista de espera por ordem de chegada, com posição.
- Cancelamento de confirmada promove quem couber nos lugares liberados
  (sem furar a fila) e gera o aviso de vaga liberada.
- Confirmação, espera, promoção, lembrete e cancelamento geram a mensagem
  de WhatsApp e ficam registrados em `reservation_messages` com status
  **`simulada`** — nenhum envio real é fingido. A tela oferece o link
  `wa.me` com o texto pronto.
- Simulador de atendimento (`POST /api/public/c/:slug/whatsapp/simulate` e
  caixa no painel): recebe `{ from, text }` — o mesmo formato que um fluxo
  n8n/Cloud API mandaria — classifica a intenção (reserva, cancelamento,
  cardápio, horário) e responde com link. Exemplo de fluxo n8n exportado em
  `examples/reservas-n8n.json`.
- Isolamento por estabelecimento em todas as rotas do painel (sessão +
  `establishment_id`), equivalente prático ao RLS por restaurante: reserva
  de outra casa não aparece nem pode ser alterada (coberto por teste).

## Ligar o WhatsApp de verdade depois

1. Criar app na Meta (WhatsApp Cloud API) e número de teste/aprovado;
   guardar token e phone-number-id **só no servidor** (ambiente).
2. Webhook da Meta → fluxo n8n (ou rota própria) → `simulate` vira o
   classificador real; reserva/cancelamento chamam as mesmas rotas.
3. Envio: trocar o registro `simulada` pela chamada à Cloud API com
   template aprovado, gravando o id da mensagem retornado.
4. Lembretes: cron (n8n ou do servidor) chamando a geração de lembrete das
   reservas do dia.

## Alternativa Supabase

As tabelas (`reservations`, `reservation_messages`, capacidade em
`establishments`) mapeiam direto para Postgres com RLS por
`establishment_id`; a promoção da fila vira função SQL atômica. O Azrik
mantém SQLite para rodar em um processo só, sem custo de infra.
