import { test, expect } from "@playwright/test";
import { expectNoHorizontalOverflow, runAxe } from "./helpers";

test("calorias: foto, alimentos, estimativa e histórico do dia", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/calorias");
  await expect(page.getByRole("heading", { name: "Calorias do prato" })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByRole("button", { name: /Arroz branco cozido/ }).click();
  await page.getByRole("button", { name: /Frango grelhado/ }).click();
  await expect(page.getByText("150 g")).toBeVisible();
  await page.getByRole("button", { name: "Aumentar porção de Frango grelhado" }).click();

  await page.getByRole("button", { name: "Estimar calorias" }).click();
  await expect(page.getByText(/Faixa provável/)).toBeVisible();
  await expect(page.getByText("Proteína")).toBeVisible();

  await page.getByRole("button", { name: "Salvar no dia" }).click();
  await expect(page.getByRole("heading", { name: "Hoje" })).toBeVisible();
  await expect(page.getByText(/Arroz branco cozido, Frango grelhado/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await runAxe(page, "calorias 390");
});
