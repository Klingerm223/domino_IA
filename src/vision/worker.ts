import { createFakePipeline } from "./fakePipeline";
import { createWorkerHost } from "./host";
import type { WorkerRequest } from "./messages";

const handle = createWorkerHost(createFakePipeline(), (response) => self.postMessage(response));
self.onmessage = (event: MessageEvent<WorkerRequest>) => void handle(event.data);
