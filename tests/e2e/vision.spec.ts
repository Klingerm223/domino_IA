import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

const analyzed = (page: import("@playwright/test").Page) =>
  page.locator("dt:text('Quadros analisados') + dd").textContent().then(Number);

test("um quadro da câmera gera resultado no painel, inclusive sem rede", async ({ page, context }) => {
  await page.goto("/?diag");
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);
  await context.setOffline(true);
  await page.reload();

  await page.getByRole("button", { name: "Ativar câmera" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Iniciar partida" }).click();

  await expect.poll(() => analyzed(page)).toBeGreaterThan(2);
  await expect(page.locator("dt:text('Erros') + dd")).toHaveText("0");
});
