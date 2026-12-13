import { expect, test } from "@playwright/test";

const heading = { level: 1, name: "Dominó ao vivo" } as const;

test("abre a tela inicial sem rede depois do primeiro acesso", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  // O primeiro carregamento ainda não é controlado pelo service worker.
  await page.reload();
  await page.waitForFunction(() => navigator.serviceWorker.controller !== null);

  await context.setOffline(true);
  await page.reload();

  await expect(page.getByRole("heading", heading)).toBeVisible();
});

test("publica um manifesto instalável", async ({ page, request }) => {
  await page.goto("/");
  const href = await page.locator('link[rel="manifest"]').getAttribute("href");
  const manifest = await (await request.get(href!)).json();

  expect(manifest.name).toBe("Dominó ao vivo");
  expect(manifest.display).toBe("standalone");
  expect(manifest.icons.map((icon: { sizes: string }) => icon.sizes)).toEqual(
    expect.arrayContaining(["192x192", "512x512"]),
  );
  for (const icon of manifest.icons) {
    const response = await request.get(`/${icon.src}`);
    expect(response.headers()["content-type"]).toBe("image/png");
  }
});

test("o Chromium não aponta impedimentos para instalar", async ({ page, context }) => {
  await page.goto("/");
  await page.evaluate(() => navigator.serviceWorker.ready);
  const session = await context.newCDPSession(page);

  const { installabilityErrors } = await session.send("Page.getInstallabilityErrors");

  // O contexto de teste do Playwright é anônimo, o que o Chromium reporta à parte.
  expect(installabilityErrors.filter((error) => error.errorId !== "in-incognito")).toEqual([]);
});
