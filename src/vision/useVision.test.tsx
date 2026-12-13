import { act, renderHook, waitFor } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import { stubClient } from "../test/client";
import { fakeFrame } from "../test/camera";
import { useVision } from "./useVision";

describe("useVision", () => {
  it("conta quadros, descartes e erros", async () => {
    const client = stubClient();
    const create = () => client;
    const onResult = vi.fn();
    const { result } = renderHook(() => useVision(create, onResult));
    await waitFor(() => expect(result.current.ready).toBe(true));

    await act(() => result.current.onFrame!(fakeFrame(), 1));
    act(() => result.current.onDrop(3));
    vi.mocked(client.analyze).mockRejectedValueOnce(new Error("quebrou"));
    await act(() => result.current.onFrame!(fakeFrame(), 2));

    expect(onResult).toHaveBeenCalledTimes(1);
    expect(result.current.metrics).toMatchObject({ analyzed: 1, dropped: 3, errors: 1, lastError: "quebrou" });
  });

  it("falha ao criar o Worker aparece nas métricas", async () => {
    const create = () => {
      throw new Error("sem Worker");
    };
    const { result } = renderHook(() => useVision(create, () => {}));
    await waitFor(() => expect(result.current.metrics.lastError).toBe("sem Worker"));
    expect(result.current.onFrame).toBeUndefined();
  });
});
