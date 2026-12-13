import { describe, expect, it, vi } from "vitest";
import { createUpdateController } from "./update";

describe("createUpdateController", () => {
  it("ativa na hora quando não há partida", () => {
    const apply = vi.fn();
    createUpdateController().updateReady(apply);
    expect(apply).toHaveBeenCalledTimes(1);
  });

  it("não ativa durante uma partida em andamento", () => {
    const apply = vi.fn();
    const controller = createUpdateController();
    controller.setMatchInProgress(true);
    controller.updateReady(apply);
    expect(apply).not.toHaveBeenCalled();
  });

  it("ativa a atualização retida quando a partida termina, uma única vez", () => {
    const apply = vi.fn();
    const controller = createUpdateController();
    controller.setMatchInProgress(true);
    controller.updateReady(apply);
    controller.setMatchInProgress(false);
    controller.setMatchInProgress(false);
    expect(apply).toHaveBeenCalledTimes(1);
  });
});
