import type { RegisterSWOptions } from "virtual:pwa-register";
import { describe, expect, it, vi } from "vitest";
import { registerServiceWorker } from "./register";
import { createUpdateController } from "./update";

describe("registerServiceWorker", () => {
  it("só recarrega com a nova versão depois que a partida termina", () => {
    const updateSW = vi.fn(async () => {});
    let options: RegisterSWOptions = {};
    const controller = createUpdateController();
    registerServiceWorker((received) => {
      options = received;
      return updateSW;
    }, controller);

    controller.setMatchInProgress(true);
    options.onNeedRefresh?.();
    expect(updateSW).not.toHaveBeenCalled();

    controller.setMatchInProgress(false);
    expect(updateSW).toHaveBeenCalledWith(true);
  });
});
