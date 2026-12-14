import { test, expect } from "@playwright/test";
import { expectNoHorizontalOverflow, runAxe } from "./helpers";

test("QR da casa: pedido de retirada sem mesa e resumo no WhatsApp", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/c/cantina-do-largo");
  await expect(page.getByText("Pedido para retirada no balcão.")).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole("heading", { name: "Pão com picanha" }).click();
  await expect(page.getByRole("dialog", { name: /Pão com picanha/i })).toBeVisible();
  await page.getByRole("button", { name: /Adicionar/ }).click();

  await expect(page.getByRole("dialog", { name: "Seu pedido" })).toBeVisible();
  await page.getByRole("button", { name: "Continuar" }).click();

  await expect(page.getByLabel("Nome para retirada")).toBeVisible();
  await page.getByLabel("Nome para retirada").fill("Marina");
  await page.getByRole("button", { name: "Enviar pedido" }).click();

  await expect(page).toHaveURL(/\/c\/cantina-do-largo\/pedido\//);
  await expect(page.getByText("Acompanhamento do pedido")).toBeVisible();
  const whatsapp = page.getByRole("link", { name: "Enviar resumo no WhatsApp" });
  await expect(whatsapp).toBeVisible();
  await expect(whatsapp).toHaveAttribute("href", /wa\.me\/11999990000/);
  await expectNoHorizontalOverflow(page);
  await runAxe(page, "acompanhamento retirada 390");
});
