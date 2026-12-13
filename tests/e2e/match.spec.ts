import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

test("joga, recarrega sem perder nem duplicar e encerra", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "Ativar câmera" }).click();
  await page.getByRole("checkbox").check();
  await page.getByRole("button", { name: "Iniciar partida" }).click();

  const tiles = page.locator(".tile-text");
  await expect(tiles).toHaveCount(6, { timeout: 30_000 });
  const before = await tiles.allTextContents();

  await page.reload();
  await expect(page.getByText("Partida pausada")).toBeVisible();
  await expect(tiles).toHaveText(before);

  await page.getByRole("button", { name: "Ativar câmera" }).click();
  await expect(page.getByText("Partida em andamento")).toBeVisible();
  // O roteiro recomeça com as mesmas pedras: nenhuma pode ser registrada de novo.
  await page.waitForTimeout(6000);
  await expect(tiles).toHaveText(before);

  await page.getByRole("button", { name: "Encerrar partida" }).click();
  await page.getByRole("button", { name: "Confirmar encerramento" }).click();
  await expect(page.getByRole("region", { name: "Resultado" })).toBeVisible();
  await page.reload();
  await expect(tiles).toHaveText(before);
});
