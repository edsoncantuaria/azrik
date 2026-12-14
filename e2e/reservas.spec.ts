import { test, expect } from "@playwright/test";
import { expectNoHorizontalOverflow, loginAsDemo, runAxe } from "./helpers";

test("reservas: página pública confirma e painel lista com avisos", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/c/cantina-do-largo/reservar");
  await expect(page.getByRole("heading", { name: "Cantina do Largo" })).toBeVisible();
  await expectNoHorizontalOverflow(page);

  await page.getByLabel("Nome", { exact: true }).fill("Marina");
  await page.getByLabel("WhatsApp com DDD").fill("(11) 99999-0000");
  await page.getByRole("button", { name: /Confirmar reserva|Entrar na lista de espera/ }).click();
  await expect(page.getByText(/Mensagem de WhatsApp \(simulada/)).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await runAxe(page, "reservar 390");

  await page.setViewportSize({ width: 1440, height: 900 });
  await loginAsDemo(page);
  await page.goto("/painel/reservas");
  await expect(page.getByRole("heading", { name: "Reservas", exact: true })).toBeVisible();
  await expect(page.getByText("Marina").first()).toBeVisible();
  await expect(page.getByRole("heading", { name: "Avisos registrados" })).toBeVisible();
  await expectNoHorizontalOverflow(page);
  await runAxe(page, "painel reservas 1440");
});
