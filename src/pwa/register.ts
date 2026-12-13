import type { RegisterSWOptions } from "virtual:pwa-register";
import type { UpdateController } from "./update";

type RegisterSW = (options: RegisterSWOptions) => (reloadPage?: boolean) => Promise<void>;

export function registerServiceWorker(registerSW: RegisterSW, controller: UpdateController): void {
  const updateSW = registerSW({
    onNeedRefresh() {
      controller.updateReady(() => void updateSW(true));
    },
  });
}
