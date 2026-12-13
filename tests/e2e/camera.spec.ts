import { expect, test } from "@playwright/test";

test.use({ launchOptions: { args: ["--use-fake-device-for-media-stream", "--use-fake-ui-for-media-stream"] } });

test("conceder a permissão exibe a prévia", async ({ page, context }) => {
  await context.grantPermissions(["camera"]);
  await page.goto("/");
  await page.getByRole("button", { name: "Ativar câmera" }).click();

  const video = page.getByLabel("Prévia da mesa");
  await expect(video).toBeVisible();
  await expect.poll(() => video.evaluate((v: HTMLVideoElement) => v.videoWidth)).toBeGreaterThan(0);
});

test("permissão negada mostra a orientação", async ({ page }) => {
  await page.addInitScript(() => {
    navigator.mediaDevices.getUserMedia = () => Promise.reject(new DOMException("negado", "NotAllowedError"));
  });
  await page.goto("/");
  await page.getByRole("button", { name: "Ativar câmera" }).click();
  await expect(page.getByRole("alert")).toContainText("Libere a permissão");
});
