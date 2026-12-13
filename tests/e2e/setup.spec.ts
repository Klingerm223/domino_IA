import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

test("prepara as zonas e inicia a partida, sem rede", async ({ page, context }) => {
  await page.goto("/?diag");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();

  await page.getByRole("button", { name: "Ativar câmera" }).click();
  await expect(page.getByRole("button", { name: /Canto 1 da zona/ })).toHaveCount(4);
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Iniciar partida" }).click();

  await expect(page.getByText("Partida em andamento")).toBeVisible();
  await expect.poll(() => page.locator("dt:text('Quadros analisados') + dd").textContent().then(Number)).toBeGreaterThan(1);
});
