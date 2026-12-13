import { test, expect, type Page } from "@playwright/test";

async function loginAsDemo(page: Page) {
  await page.goto("/entrar");
  await page.getByLabel("E-mail").fill("demo@azrik.local");
  await page.getByLabel("Senha").fill("azrik123");
  await page.getByRole("button", { name: "Entrar" }).click();
  await page.waitForURL(/\/painel/);
}

test("mesas: criar em modal e acoes no menu", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/painel/mesas");
  await expect(page.getByRole("heading", { name: "Mesas e QR" })).toBeVisible();
  const name = `Mesa E2E ${Date.now() % 100000}`;
  await page.getByRole("button", { name: "Nova mesa" }).click();
  await expect(page.getByRole("alertdialog", { name: "Nova mesa" })).toBeVisible();
  await page.getByRole("textbox", { name: "Nova mesa" }).fill(name);
  await page.getByRole("button", { name: "Adicionar mesa" }).click();
  await expect(page.getByRole("region", { name: "Notificações" })).toContainText("Mesa criada.");
  const card = page.locator("article", { hasText: name });
  await expect(card).toBeVisible();
  await expect(card.getByRole("button", { name: "Ver conta" })).toBeVisible();
  await expect(card.getByRole("button", { name: "Novo código" })).toHaveCount(0);
  await expect(card.getByRole("button", { name: "Remover" })).toHaveCount(0);
  await card.getByRole("button", { name: "Mais ações da mesa" }).click();
  await expect(card.getByRole("menuitem", { name: "Novo código" })).toBeVisible();
  await card.getByRole("menuitem", { name: "Novo código" }).click();
  await expect(page.getByRole("region", { name: "Notificações" })).toContainText(
    "Código do QR renovado.",
  );
});

test("cardapio: nova categoria em modal", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/painel/cardapio");
  await expect(page.getByRole("heading", { name: "Editor do cardápio" })).toBeVisible();
  const name = `Categoria E2E ${Date.now() % 100000}`;
  await page.getByRole("button", { name: "Nova categoria" }).click();
  await expect(page.getByRole("alertdialog", { name: "Nova categoria" })).toBeVisible();
  await page.getByRole("textbox", { name: "Nova categoria" }).fill(name);
  await page.getByRole("button", { name: "Adicionar categoria" }).click();
  await expect(page.getByRole("region", { name: "Notificações" })).toContainText(
    "Categoria adicionada.",
  );
  await expect(page.getByText(name)).toBeVisible();
});

test("relatorios: so A receber em destaque, periodo recolhido", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/painel/relatorios");
  await expect(page.getByRole("heading", { name: "Resumo do período" })).toBeVisible();
  await expect(page.locator("#from")).toHaveCount(0);
  await page.getByRole("button", { name: /^Período:/ }).click();
  await expect(page.locator("#from")).toBeVisible();
  await expect(page.locator("#to")).toBeVisible();
  const receber = page.getByRole("button", { name: /A receber/ });
  await expect(receber).toBeVisible();
  await receber.click();
  await expect(page.locator("#parcelas-vencer")).toBeInViewport();
});

test("pedidos: abrir cozinha e entregues no menu, busca visivel", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/painel");
  await expect(page.getByRole("heading", { name: "Pedidos" })).toBeVisible();
  await expect(page.getByPlaceholder("Buscar pedido, cliente ou mesa")).toBeVisible();
  await page.getByRole("button", { name: "Ações dos pedidos" }).click();
  await expect(page.getByRole("menuitem", { name: "Abrir cozinha" })).toBeVisible();
  await expect(page.getByRole("menuitem", { name: /entregues\/cancelados/ })).toBeVisible();
});

test("cozinha: titulo 17px", async ({ page }) => {
  await loginAsDemo(page);
  await page.goto("/cozinha");
  const h1 = page.getByRole("heading", { name: "Cozinha" });
  await expect(h1).toBeVisible();
  await expect(h1).toHaveCSS("font-size", "17px");
});
