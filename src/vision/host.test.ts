import { describe, expect, it, vi } from "vitest";
import { fakeFrame } from "../test/camera";
import { createFakePipeline } from "./fakePipeline";
import { createWorkerHost } from "./host";
import type { WorkerResponse } from "./messages";
import type { VisionPipeline } from "./pipeline";
import { demoMoves, scriptMatch } from "./script";

function setup(pipeline: VisionPipeline) {
  const posted: WorkerResponse[] = [];
  const handle = createWorkerHost(pipeline, (r) => posted.push(r));
  const analyze = (id: number, frame = fakeFrame()) => handle({ type: "ANALYZE_FRAME", id, frame, capturedAt: id });
  return { posted, handle, analyze };
}

describe("createWorkerHost", () => {
  it("ANALYZE_FRAME antes de INITIALIZE devolve erro tipado e fecha o quadro", async () => {
    const { posted, analyze } = setup(createFakePipeline());
    const frame = fakeFrame();
    await analyze(1, frame);
    expect(posted[0]).toMatchObject({ type: "ERROR", code: "NOT_INITIALIZED" });
    expect(frame.close).toHaveBeenCalled();
  });

  it("um segundo quadro durante o processamento não é enfileirado", async () => {
    let finish!: () => void;
    const analyzeSpy = vi.fn(
      () => new Promise<never>((_r, reject) => (finish = () => reject(new Error("fim")))),
    );
    const { posted, handle, analyze } = setup({ ...createFakePipeline(), analyze: analyzeSpy });
    await handle({ type: "INITIALIZE", id: 1, modelUrl: "" });
    const first = analyze(2);
    await analyze(3);
    finish();
    await first;

    expect(analyzeSpy).toHaveBeenCalledTimes(1);
    expect(posted[1]).toMatchObject({ id: 3, code: "BUSY" });
    expect(posted[2]).toMatchObject({ id: 2, code: "PIPELINE_FAILED" });
  });

  it("RESET faz o roteiro recomeçar", async () => {
    const { posted, handle, analyze } = setup(createFakePipeline(scriptMatch(demoMoves)));
    await handle({ type: "INITIALIZE", id: 1, modelUrl: "" });
    await analyze(2);
    await analyze(3);
    await handle({ type: "RESET", id: 4 });
    await analyze(5);

    const boxes = posted.flatMap((r) => (r.type === "FRAME_RESULT" ? [r.result.detections[0]!.box] : []));
    expect(boxes[2]).toEqual(boxes[0]);
    expect(boxes[1]).not.toEqual(boxes[0]);
  });

  it("falhas de inicialização, análise e encerramento viram erro", async () => {
    const boom = async () => {
      throw new Error("sem modelo");
    };
    const broken = setup({ initialize: boom, analyze: boom, reset() {}, dispose: boom });
    await broken.handle({ type: "INITIALIZE", id: 1, modelUrl: "" });
    await broken.handle({ type: "DISPOSE", id: 2 });
    expect(broken.posted.map((r) => r.type)).toEqual(["ERROR", "ERROR"]);

    const failing = setup({ ...createFakePipeline(), analyze: boom });
    await failing.handle({ type: "INITIALIZE", id: 1, modelUrl: "" });
    const frame = fakeFrame();
    await failing.analyze(2, frame);
    expect(failing.posted[1]).toMatchObject({ code: "PIPELINE_FAILED", message: "sem modelo" });
    expect(frame.close).toHaveBeenCalled();
    await failing.handle({ type: "DISPOSE", id: 3 });
    expect(failing.posted[2]).toEqual({ type: "DONE", id: 3 });
  });
});
