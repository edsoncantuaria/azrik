import { test, expect } from "@playwright/test";

test("landing: SEO, links, interacoes e assinatura respeitam reduced-motion", async ({
  page,
  request,
}) => {
  await page.goto("/");
  await expect(page).toHaveTitle(/Azrik/);

  const description = page.locator('meta[name="description"]');
  await expect(description).toHaveAttribute("content", /cardápio digital/i);
  await expect(page.locator('meta[property="og:title"]')).toHaveAttribute("content", /Azrik/);
  await expect(page.locator('meta[property="og:image"]')).toHaveAttribute("content", /og\.png/);
  await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", /azrik/);

  // assinatura anima sem reduced-motion
  const signature = page.locator('[data-signature="ticket"]');
  await expect(signature).toBeVisible();
  await expect(signature).toHaveAttribute("data-animated", "true");

  // CTAs principais resolvem
  const cta = page.getByRole("link", { name: /Abrir painel de pedidos/ }).first();
  await expect(cta).toHaveAttribute("href", "/criar-conta");
  const edson = page.getByRole("link", { name: /Falar com o Edson|Pedir orçamento/ }).first();
  await expect(edson).toHaveAttribute("href", "https://edsondev.com.br");

  // Interacao 1: Passagem da cozinha (Novo -> Preparando -> Pronto -> Conta -> Novo)
  const advanceBtn = page.getByRole("button", { name: "Avançar comanda da Mesa 4" });
  await advanceBtn.click();
  await expect(page.getByRole("button", { name: "Marcar Mesa 4 como pronta" })).toBeVisible();
  await page.getByRole("button", { name: "Marcar Mesa 4 como pronta" }).click();
  await expect(page.getByRole("button", { name: "Fechar a conta da Mesa 4" })).toBeVisible();
  await page.getByRole("button", { name: "Fechar a conta da Mesa 4" }).click();
  await expect(page.getByRole("button", { name: "Pendurar nova comanda" })).toBeVisible();
  await page.getByRole("button", { name: "Pendurar nova comanda" }).click();
  await expect(advanceBtn).toBeVisible();

  // Interacao 2: Popover informativo abre e fecha com Esc
  const infoBtn = page.getByRole("button", { name: "Como o fluxo funciona" });
  await infoBtn.click();
  await expect(page.locator("#pop-fluxo")).toBeVisible();
  await page.keyboard.press("Escape");
  await expect(page.locator("#pop-fluxo")).toHaveCount(0);

  // Interacao 3: Navegacao por setas nos tempos do servico
  const firstTab = page.getByRole("tab", { name: /Entrada — QR na mesa/ });
  await firstTab.focus();
  await page.keyboard.press("ArrowDown");
  const secondTab = page.getByRole("tab", { name: /Pedido — direto na comanda/ });
  await expect(secondTab).toHaveAttribute("aria-selected", "true");
  await expect(secondTab).toBeFocused();
  await page.keyboard.press("End");
  const fourthTab = page.getByRole("tab", { name: /Conta — fecha na mesa/ });
  await expect(fourthTab).toHaveAttribute("aria-selected", "true");

  // Interacao 4: Salao de mesas troca comanda selecionada
  const salao = page.locator("#mesas");
  await salao.getByRole("button", { name: /Mesa 3.*Conta/ }).click();
  await expect(page.locator(".az-mesa-detalhe")).toContainText("Mesa 3");
  await expect(page.locator(".az-mesa-detalhe")).toContainText("Pediu a conta");

  // Volta para Mesa 4 (R$ 96,00) e testa conta inteira / metade / parcelada
  await salao.getByRole("button", { name: /Mesa 4.*Preparando/ }).click();
  const conta = page.locator("#conta");
  await conta.getByRole("button", { name: /Metade agora/ }).click();
  await expect(page.locator(".az-recibo")).toContainText("R$ 48,00");
  await conta.getByRole("button", { name: /Parcelada/ }).click();
  await expect(page.locator(".az-recibo")).toContainText("R$ 24,00");
  await conta.getByRole("button", { name: /Cartão/ }).click();
  await expect(page.locator(".az-recibo")).toContainText("Cartão");

  const heroResp = await request.get("/");
  expect(heroResp.ok()).toBeTruthy();
});

test("landing: com reduced-motion nada anima", async ({ browser }) => {
  const context = await browser.newContext({
    reducedMotion: "reduce",
    viewport: { width: 1440, height: 900 },
  });
  const page = await context.newPage();
  await page.goto("/");

  const signature = page.locator('[data-signature="ticket"]');
  await expect(signature).toHaveAttribute("data-animated", "false");
  await expect(signature).not.toHaveClass(/signature-on/);

  const transition = await signature.evaluate((el) => {
    const t = getComputedStyle(el.querySelector(".signature-ticket")!);
    return { transitionDuration: t.transitionDuration, animationName: t.animationName };
  });
  expect(
    transition.transitionDuration === "0s" ||
      transition.transitionDuration === "0.001s" ||
      transition.transitionDuration === "",
  ).toBeTruthy();

  await context.close();
});

test("landing: mobile 390 mostra comanda inteira na primeira tela sem overflow", async ({
  browser,
}) => {
  const context = await browser.newContext({
    viewport: { width: 390, height: 844 },
    locale: "pt-BR",
  });
  const page = await context.newPage();
  await page.goto("/");

  const overflow = await page.evaluate(
    () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
  );
  expect(overflow).toBeLessThanOrEqual(2);

  const box = await page.locator(".az-comanda").boundingBox();
  expect(box).toBeTruthy();
  expect(box!.y + box!.height).toBeLessThanOrEqual(844);

  await context.close();
});
