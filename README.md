<a id="readme-top"></a>

<div align="center">

<img src="./src/web/public/logo.svg" alt="Azrik logo" width="96">

# Azrik

**The paper order ticket, turned into a screen.**

QR menu and live orders for small restaurants, cafés and food trucks. Customers order from their phone; the kitchen sees it in real time.

[Quickstart](#quickstart) · [What it is](#what-it-is) · [How to test](#how-to-test) · [License](#license)

**Language:** [English](README.md) · [Português (BR)](README.pt-BR.md)

</div>

> [!IMPORTANT]
> Local-first demo. No online payment gateway, no delivery, no iFood integration. Azrik organizes orders (table/counter/pickup), records payments received at the counter (Pix/cash/card, partial or installment plans, with receipt) and live status — it does not charge online or issue invoices.

<div align="center">
  <img src="./docs/assets/preview.gif" alt="Azrik kitchen pass flow: Mesa 4 order ticket slides across New, Preparing, Ready and Bill stations" width="760">
</div>

## What it is

Azrik is a single-process Node.js web app for small food businesses. The owner manages the menu and tables (QR codes), customers order from their phone (table QR, or house QR for counter pickup with the name on the ticket), and the kitchen/counter panel receives orders live over WebSocket. Order tracking can send a summary to the house WhatsApp via a `wa.me` link. The UI is in Brazilian Portuguese (PT-BR) with the Azrik tile-wall and kitchen-pass visual identity (wine field `#7D152B`, tile teal `#0B6166`, fair yellow `#FFD659`, ticket paper `#FFF6E3`, Fraunces + Nunito). The kitchen display (KDS) adds a pickup-room view with ready orders in large numbers, keyboard advance (keys 1–9 in pass order, `S` toggles the view) and a fullscreen button for TV. A public plate-calories page (`/calorias`) estimates kcal/macros from a photo kept on the device plus confirmed foods/portions, using a local food table with a ±20% range and an on-device daily history; a vision provider can be plugged in server-side later (`docs/calorias.md`). Reservations with a WhatsApp waitlist run at `/c/:slug/reservar` and `/painel/reservas`: per-slot seat capacity without overbooking, FIFO waitlist with automatic promotion on cancellation, and confirmation/reminder messages recorded as simulated until real WhatsApp credentials are configured (`docs/reservas-whatsapp.md`). The orders board opens clean: one primary action, search and chips, station pass rail, paper order tickets with icon+label status stamps, secondary actions in menus, empty columns collapsed and waiting time that turns wine red when late.

## What it is not

- No online payment gateway (payments received at the counter are recorded, not charged online).
- No delivery.
- No iFood integration.
- No tax/invoice calculation.

## Quickstart

Requirements: Node.js 22+ and npm.

```bash
npm install
npm run build
AZRIK_SEED=1 npm start
```

Expected output:

```text
Azrik rodando em http://127.0.0.1:3000
```

Open `http://127.0.0.1:3000`. Demo account (seed/README only, never shown in the UI):

| Field    | Value              |
| -------- | ------------------ |
| Email    | `demo@azrik.local` |
| Password | `azrik123`         |

Health check:

```bash
curl -s http://127.0.0.1:3000/api/health
# {"ok":true}
```

## Screenshots

| Landing                                                  | Menu on the customer phone                                       |
| -------------------------------------------------------- | ---------------------------------------------------------------- |
| ![Azrik landing page](docs/screenshots/landing-1440.png) | ![QR menu on a phone](docs/screenshots/cardapio-cliente-360.png) |

| Orders panel                                                   | Kitchen (KDS)                                                        |
| -------------------------------------------------------------- | -------------------------------------------------------------------- |
| ![Live orders panel](docs/screenshots/painel-pedidos-1440.png) | ![Kitchen display with order columns](docs/screenshots/kds-1920.png) |

| Tables and QR codes                                                   | Reports                                                                             |
| --------------------------------------------------------------------- | ----------------------------------------------------------------------------------- |
| ![Tables with printable QR codes](docs/screenshots/mesas-qr-1440.png) | ![Period report with revenue and receivables](docs/screenshots/relatorios-1440.png) |

More captures (payment, receipt, table bill, menu editor, onboarding) in [`docs/screenshots/`](docs/screenshots/).

## What it validates

| Rule                                                                                                                        | Covered by                                                           |
| --------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------- |
| The total is computed on the server with options and quantity; the client cannot tamper with a price                        | `tests/api-orders.test.ts`, `tests/domain.test.ts`                   |
| Required option groups, single-choice exactly one, multiple-choice min and max, duplicates and foreign options are rejected | `tests/domain-extra.test.ts`, `tests/api-orders.test.ts`             |
| Quantity must be between 1 and 99; an order without items is refused                                                        | `tests/domain-extra.test.ts`, `tests/domain.test.ts`                 |
| Order status flow new, preparing, ready, delivered; cancelling needs a reason; skipping or going back is refused            | `tests/domain-extra.test.ts`, `tests/api-orders.test.ts`             |
| A closed venue, an unavailable item and a wrong table code refuse the order; a per-table cooldown stops abuse               | `tests/api-orders.test.ts`                                           |
| Daily order numbering restarts on the next day, by time zone                                                                | `tests/domain.test.ts`, `tests/api-orders.test.ts`                   |
| No cross-venue access to categories, items, tables, orders and reports (IDOR)                                               | `tests/api-idor.test.ts`                                             |
| Photo upload checks signature and size (1 MB); a fake image extension is rejected                                           | `tests/ws-and-upload.test.ts`, `tests/api-reports-upload-ws.test.ts` |
| Live updates: a panel never receives another venue's events; an order socket only receives its own order                    | `tests/api-reports-upload-ws.test.ts`                                |
| Password reset (expiry, reuse, no email enumeration), password change invalidates other sessions, account deletion          | `tests/integration.test.ts`, `tests/api-hardening.test.ts`           |
| Login and register rate limit, without throttling ordinary menu traffic from a shared Wi-Fi IP                              | `tests/api-hardening.test.ts`                                        |
| Reports: totals, average ticket, best sellers and time to ready checked by hand; CSV with BOM and escaping                  | `tests/api-reports-upload-ws.test.ts`                                |
| Payments: total/paid/remaining computed on the server; overpayment and payments on cancelled orders are refused             | `tests/payments.test.ts`                                             |
| Installment plans (2–12) split in equal cents (remainder on the last one), first installment paid now, monthly due dates    | `tests/payments.test.ts`                                             |
| Settle a pending installment, reverse a paid one (receipt kept, marked as reversed), receipt code per payment               | `tests/payments.test.ts`                                             |
| No cross-venue access to payments, table bills and receipts (IDOR)                                                          | `tests/payments.test.ts`                                             |
| Table bill shows open orders; delivered and fully paid leaves the bill; reports split received vs to receive (CSV columns)  | `tests/payments.test.ts`, `tests/api-reports-upload-ws.test.ts`      |

## How to test

The CI runs the same command:

```bash
npm run check
```

Individual steps: `npm run lint`, `npm run typecheck`, `npm run format:check`, `npm test`, `npm run build`, `npm run test:e2e`.

## Docs

- Full product/validation details (PT-BR): [README.pt-BR.md](README.pt-BR.md)
- Contributing: [CONTRIBUTING.md](CONTRIBUTING.md)
- Security: [SECURITY.md](SECURITY.md)
- Decisions: [docs/decisions.md](docs/decisions.md)

## License

MIT. See [LICENSE](LICENSE).
