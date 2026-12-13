import { describe, expect, it, vi } from "vitest";
import { fakeFrame } from "../test/camera";
import { createFrameSampler } from "./frameSampler";

describe("createFrameSampler", () => {
  it("com o consumidor ocupado, entrega só o quadro mais recente e fecha os demais", async () => {
    let finish!: () => void;
    const consume = vi.fn(() => new Promise<void>((resolve) => (finish = resolve)));
    const sampler = createFrameSampler(consume);
    const [first, second, third, fourth] = [fakeFrame(), fakeFrame(), fakeFrame(), fakeFrame()];

    sampler.push(first, 1);
    sampler.push(second, 2);
    sampler.push(third, 3);
    sampler.push(fourth, 4);
    finish();
    await vi.waitFor(() => expect(consume).toHaveBeenCalledTimes(2));

    expect(consume).toHaveBeenLastCalledWith(fourth, 4);
    expect(second.close).toHaveBeenCalled();
    expect(third.close).toHaveBeenCalled();
    expect(fourth.close).not.toHaveBeenCalled();
    expect(sampler.dropped).toBe(2);
  });

  it("continua entregando depois de uma falha do consumidor", async () => {
    vi.spyOn(console, "error").mockImplementation(() => {});
    const consume = vi.fn().mockRejectedValueOnce(new Error("x")).mockResolvedValue(undefined);
    const sampler = createFrameSampler(consume);

    sampler.push(fakeFrame(), 1);
    await vi.waitFor(() => expect(console.error).toHaveBeenCalled());
    sampler.push(fakeFrame(), 2);

    expect(consume).toHaveBeenCalledTimes(2);
  });

  it("clear fecha o quadro pendente", () => {
    const sampler = createFrameSampler(() => new Promise(() => {}));
    const pending = fakeFrame();
    sampler.push(fakeFrame(), 1);
    sampler.push(pending, 2);
    sampler.clear();
    expect(pending.close).toHaveBeenCalled();
  });
});
