import { useEffect, useState } from "react";
import type { QualityIssue } from "./captureQuality";

const warnings: Record<QualityIssue, string> = {
  dark: "A imagem está escura. Aumente a iluminação da mesa.",
  saturated: "Há luz forte demais ou reflexo na mesa. Ajuste a iluminação.",
  blurred: "A imagem está desfocada. Fixe o celular e limpe a lente.",
};

interface Props {
  cameraActive: boolean;
  /** Devolve undefined enquanto não houver imagem para avaliar. */
  checkQuality: () => QualityIssue[] | undefined;
  onStart: () => void;
  intervalMs?: number;
}

export function SetupScreen({ cameraActive, checkQuality, onStart, intervalMs = 1000 }: Props) {
  const [issues, setIssues] = useState<QualityIssue[]>();
  const [visible, setVisible] = useState(false);

  useEffect(() => {
    if (!cameraActive) return setIssues(undefined);
    const timer = setInterval(() => setIssues(checkQuality()), intervalMs);
    return () => clearInterval(timer);
  }, [cameraActive, checkQuality, intervalMs]);

  return (
    <section aria-label="Preparação">
      <ol>
        <li>Prenda o celular acima da mesa, com a câmera virada para baixo.</li>
        <li>Enquadre a mesa inteira e as quatro posições.</li>
        <li>Jogador 1 fica embaixo na imagem, 2 à esquerda, 3 em cima e 4 à direita.</li>
        <li>Arraste os cantos se precisar ajustar as zonas. Ninguém troca de lugar durante a partida.</li>
      </ol>
      {cameraActive && !issues && <p role="status">Verificando a imagem…</p>}
      {issues?.length === 0 && <p role="status">✓ Imagem adequada</p>}
      {issues?.map((issue) => (
        <p key={issue} role="alert">
          ⚠ {warnings[issue]}
        </p>
      ))}
      <label>
        <input type="checkbox" checked={visible} onChange={(e) => setVisible(e.target.checked)} /> Toda a área de jogo
        está visível
      </label>
      <p>
        <button type="button" disabled={!cameraActive || !visible || !issues} onClick={onStart}>
          Iniciar partida
        </button>
      </p>
    </section>
  );
}
