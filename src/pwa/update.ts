export interface UpdateController {
  /** Avisa que há uma versão nova em espera; `apply` a ativa. */
  updateReady(apply: () => void): void;
  /** Sinal de partida em andamento. Enquanto for verdadeiro, nada é ativado. */
  setMatchInProgress(inProgress: boolean): void;
}

export function createUpdateController(): UpdateController {
  let matchInProgress = false;
  let pending: (() => void) | undefined;

  const flush = () => {
    if (matchInProgress || !pending) return;
    const apply = pending;
    pending = undefined;
    apply();
  };

  return {
    updateReady(apply) {
      pending = apply;
      flush();
    },
    setMatchInProgress(inProgress) {
      matchInProgress = inProgress;
      flush();
    },
  };
}

export const updateController = createUpdateController();
