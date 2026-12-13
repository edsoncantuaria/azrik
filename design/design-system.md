# Azrik — sistema visual (Parede de Azulejos & Passagem da Cozinha)

Conceito: **a parede de azulejos da feira vira a passagem da cozinha** — cada pedido é uma comanda de papel com furo de presilha e picote que desliza do salão (QR/mesa) até a conta, sobre campo vinho chapado.

## Paleta declarada

- **Campo vinho:** `#7D152B` (`--vinho`) · fundo da passagem `#5E0E20` (`--vinho-fundo`) · sombra/tinta `#4A0A19` (`--vinho-tinta`)
- **Teal-azulejo:** `#0B6166` (`--teal-azulejo`) · faixa/topbar `#07474B` (`--teal-fundo`) · suave `#E4F2F2`
- **Amarelo-feira:** `#FFD659` (`--amarelo`) · contraste sobre papel `#7C4F00` (`--amarelo-tinta`)
- **Papel de comanda:** `#FFF6E3` (`--papel`) · fundo suave do painel `#FAF4E8` (`--bg-tile`) · borda `#E5D5B7`
- **Tinta:** `#33101B` (`--tinta`) · apoio `#623745` (`--tinta-suave`)

Contraste WCAG AA validado em todos os pares (e automatizado via `axe-core` em 360/768/1440/1920):

- Papel `#FFF6E3` sobre vinho `#7D152B`: 9,7:1
- Amarelo `#FFD659` sobre vinho `#7D152B`: 7,5:1
- Tinta `#33101B` sobre amarelo `#FFD659`: 11,8:1
- Papel `#FFF6E3` sobre teal `#0B6166`: 6,7:1

## Tipografia e ritmo espacial (self-hosted via npm)

- **Display:** `Fraunces Variable` (`@fontsource-variable/fraunces`, pesos 300–900 + itálico) para títulos, números de mesa/pedido e preços.
- **UI e corpo:** `Nunito` (`@fontsource/nunito`, pesos 400–900) com `tabular-nums` em valores, horários e contadores.
- **Escala modular:** ratio `1.25` (Major Third, base `16px`) declarada em `src/web/styles/tokens.css` (`--step--1` a `--step-6` e `--step-hero`).
- **Espaçamento:** ritmo em múltiplos de `8px` (`--sp-1: 8px` até `--sp-12: 96px`).

## Forma, movimento e superfícies

- **Motivo de azulejo:** grade de rejunte + losango concêntrico em SVG inline (`--azulejo-claro`, `--rejunte-claro`, `--rejunte-papel`), marca de azulejo em `favicon.svg`, `logo.svg`, `logo-dark.svg` e `og.svg`.
- **Comanda de papel:** furo de presilha no topo, borda serrilhada (picote) na base e selo de estado sempre com **ícone + rótulo** (`● Novo`, `▲ Preparando`, `✓ Pronto`, `⚠ Atrasado`, `◆ Conta`).
- **Toldo de feira:** listras vinho/amarelo com aba recortada e sombra projetada na seção de conta.
- **Animação-assinatura:** apenas `transform`/`opacity` com easing mecânico (`cubic-bezier(0.22, 1, 0.36, 1)`), balanço pendurado no gancho ao avançar a comanda e assentamento do carimbo com rotação+escala; desligada integralmente sob `prefers-reduced-motion: reduce`.

## Aplicação nas telas

- **Landing (`/`):** pôster sobre campo vinho + passagem interativa da cozinha (trilho horizontal em desktop e vertical em `<= 860px` com comanda inteira na primeira tela), tempos do serviço com navegação por setas no `tablist` e prévia clicável, salão de mesas selecionável, conta sob toldo recalculando Pix/cartão e inteira/metade/parcelada, planos claros e FAQ em placas penduradas.
- **Painel logado (`/painel`):** topbar sticky em teal-azulejo com filete amarelo-feira, trilho superior da passagem sobre as 3 estações (`Novos` vinho, `Preparando` teal, `Prontos` amarelo), cards de pedido em papel de comanda com picote e selo ícone+rótulo, preservando busca, filtros, menus, modais e toasts com desfazer.
- **Cozinha (`/cozinha`):** fundo teal-azulejo noturno, relógio vinho/amarelo, comandas em papel com urgência ícone+rótulo (`No tempo` teal, `Atenção` amarelo, `Atrasado` vinho).
- **Autenticação e erros (`/entrar`, `/criar-conta`, `/404`):** parede de azulejos vinho com cartão em papel de comanda.
