# Changelog

## [Unreleased]

### Cardápio digital por QR: retirada e WhatsApp

- **QR da casa:** cardápio geral (`/c/:slug`) aceita pedido de retirada no balcão com nome obrigatório na comanda, além do QR de mesa com código secreto; QR da casa aparece em Mesas e na folha de impressão.
- **Resumo no WhatsApp:** acompanhamento do pedido oferece envio do resumo (número, itens e total) para o WhatsApp cadastrado da casa, via link `wa.me`.

### KDS ao vivo: salão, teclado e tela cheia

- **Vista do salão:** pedidos prontos em número grande para a tela de retirada, com baixa de entregue no mesmo toque; a cozinha segue nas três colunas da passagem.
- **Teclado:** teclas 1–9 avançam as comandas na ordem da passagem (número visível em cada comanda), `S` alterna cozinha/salão e há botão de tela cheia para TV.

### Foto do prato → calorias (estimativa local)

- **Página `/calorias`:** foto tirada/escolhida no celular (não sai do aparelho), confirmação de alimentos e porções, estimativa de kcal/macros com faixa de ±20% sobre tabela local de preparos comuns e histórico do dia no aparelho.
- **Integração pronta:** conta no servidor com rate limit e ponto de ligação para provedor de visão com chave só no servidor (`docs/calorias.md`); sem provedor, a API declara `provider: "local"`.

### Reservas com lista de espera no WhatsApp

- **Reserva pública e painel:** capacidade de lugares por horário sem overbooking, lista de espera por ordem de chegada com promoção automática ao cancelar, marcação de sentada e lembrete.
- **WhatsApp honesto:** confirmação, espera, vaga liberada, lembrete e cancelamento geram a mensagem e ficam registrados como `simulada` (link `wa.me` pronto); simulador de atendimento com o formato do webhook e fluxo n8n exportado (`examples/reservas-n8n.json`, `docs/reservas-whatsapp.md`).

### Diferenciação visual: Parede de Azulejos & Passagem da Cozinha

- **Tokens e tipografia:** paleta Azrik declarada em `tokens.css` (campo vinho `#7D152B`, teal-azulejo `#0B6166`, amarelo-feira `#FFD659`, papel `#FFF6E3`, tinta `#33101B`), escala tipográfica modular (ratio `1.25`) em `Fraunces Variable` + `Nunito` locais (`@fontsource-variable/fraunces`, `@fontsource/nunito`) e espaçamentos em múltiplos de `8px`.
- **Ativos de marca e OG:** `favicon.svg`, `logo.svg`, `logo-dark.svg`, `og.svg`, `og.png`, `manifest.webmanifest` e metadados Open Graph alinhados ao motivo de azulejo.
- **Landing interativa:** pôster sobre campo vinho com a **Passagem da Cozinha** clicável (comanda da Mesa 4 desliza entre Novo, Preparando, Pronto e Conta com balanço pendurado e carimbo animado), tempos do serviço com navegação por setas no `tablist` e prévia clicável, salão de mesas selecionável, conta sob toldo com sombra recalculando Pix/cartão e divisão inteira/metade/parcelada, planos sem preço inventado e FAQ em placas penduradas; trilho vertical no mobile `390` e tablet `768`.
- **App logado, KDS e erros:** topbar em teal-azulejo com motivo discreto e filete amarelo-feira, trilho e cabeçalhos de estação na passagem de pedidos, comandas em papel com furo/picote e selo ícone+rótulo (`Novo`, `Preparando`, `Pronto`, `Atrasado`), KDS em teal noturno com comandas de papel e páginas de auth/erro sobre campo vinho — mantendo busca, filtros, menus, modais, combobox e toasts.
- **Verificação e capturas:** `projeto.json` criado, E2E da landing ampliado (incluindo setas no `tablist`, passagem, salão, conta, popover e mobile `390`), 33/33 testes E2E + axe passando e capturas + `preview.gif` regenerados.

### Rebranding: Comandê → Azrik

- **Nome de marca:** Comandê foi rebrandado para Azrik em toda a superfície (UI, landing, títulos, metadados/OG, manifest, READMEs, documentação).
- **Logo e favicon:** SVG regenerados com o monograma "A" geométrico, mantendo as cores do trio (teal #0B6166, amarelo #FFD659, vinho #7D152B).
- **package.json:** Nome do pacote alterado de `comande` para `azrik`.
- **Variáveis de ambiente:** Novas variáveis `AZRIK_*` adicionadas (AZRIK*DB_PATH, AZRIK_BASE_URL, AZRIK_SESSION_SECRET, etc.) com fallback para `COMANDE*\*` para migração retroativa.
- **Cookie de sessão:** Renomeado de `comande_session` para `azrik_session` (migração automática via fallback).
- **Service Worker cache:** Atualizado de `comande-v2` para `azrik-v2`.
- **Seed/demo:** Credenciais atualizadas (demo@azrik.local / azrik123).
- **URLs do GitHub:** Apontando para `edson-cantuaria/azrik`.
- **Trio semântico de cores:** Status de pedidos (novo/preparando/pronto) agora usam teal, amarelo e vinho em vez de tangerina/butter/night-ok.
- **Identificadores internos mantidos:** Nome do banco (`comande.sqlite`), variáveis de ambiente `COMANDE_*` (fallback), estrutura de tabelas e chaves de storage — documentados como pendência de migração no README.

## 0.1.0 - 2026-12-04

- Base do projeto (Node 22, TypeScript, Fastify, SQLite com migrações).
- Domínio: cálculo de total, validação de opções, transições de status e numeração diária.
- API de autenticação, estabelecimento, cardápio, mesas, pedidos, relatórios e upload.
- WebSocket para painel/cozinha e acompanhamento público do pedido.
- Front-end: landing, autenticação, onboarding, painel, editor de cardápio, mesas/QR, KDS, cardápio público e acompanhamento.
- Testes de domínio/integração (Vitest) e fluxo ponta a ponta (Playwright + axe).
