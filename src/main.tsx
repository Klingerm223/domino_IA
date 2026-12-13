import { StrictMode } from "react";
import { createRoot } from "react-dom/client";
import { registerSW } from "virtual:pwa-register";
import { App } from "./App";
import { registerServiceWorker } from "./pwa/register";
import { updateController } from "./pwa/update";
import { createRepository } from "./state/db";
import "./styles.css";

const repository = createRepository();

createRoot(document.getElementById("root")!).render(
  <StrictMode>
    <App repository={repository} />
  </StrictMode>,
);

// Uma partida interrompida precisa ser conhecida antes de qualquer atualização ser ativada.
repository
  .load()
  .then((saved) => updateController.setMatchInProgress(!!saved && saved.match.status !== "finished"))
  .catch(() => {})
  .finally(() => registerServiceWorker(registerSW, updateController));
