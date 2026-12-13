import { describe, expect, it } from "vitest";
import { fakeFrame } from "../test/camera";
import { inMemoryWorker } from "../test/worker";
import { createVisionClient } from "./client";
import { createFakePipeline } from "./fakePipeline";

describe("createVisionClient", () => {
  it("inicializa, analisa, reinicia e encerra", async () => {
    const client = createVisionClient(inMemoryWorker(createFakePipeline()));
    await client.initialize("");
    const result = await client.analyze(fakeFrame(), 7);
    expect(result.capturedAt).toBe(7);
    expect(result.detections).toHaveLength(1);
    await client.reset();
    await client.dispose();
    await client.dispose();
  });

  it("rejeita com o código do erro", async () => {
    const client = createVisionClient(inMemoryWorker(createFakePipeline()));
    await expect(client.analyze(fakeFrame(), 1)).rejects.toThrow("NOT_INITIALIZED");
  });

  it("a queda do Worker rejeita o pendente e fecha os quadros seguintes", async () => {
    const worker = inMemoryWorker(createFakePipeline());
    worker.postMessage = () => {};
    const client = createVisionClient(worker);
    const pending = client.initialize("");
    worker.onerror?.({ message: "sem memória" } as ErrorEvent);
    await expect(pending).rejects.toThrow("sem memória");

    const frame = fakeFrame();
    await expect(client.analyze(frame, 1)).rejects.toThrow("parou");
    expect(frame.close).toHaveBeenCalled();
    await expect(client.reset()).rejects.toThrow("parou");
  });
});
