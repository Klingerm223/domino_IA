export interface TrackerConfig {
  /** Observações seguidas, paradas e com a mesma leitura, para confirmar. */
  stableFrames: number;
  /** Observações paradas sem conseguir confirmar até emitir evento incerto. */
  giveUpFrames: number;
  /** Quadros sem ver a pedra antes de abandonar o rastro (mão passando por cima). */
  maxMissedFrames: number;
  /** Deslocamento máximo do centro entre quadros para a pedra ser considerada parada. */
  stillDistance: number;
  /** Distância máxima para associar uma caixa sem sobreposição a um rastro. */
  matchDistance: number;
  /** Confiança combinada mínima (detecção × leitura). */
  minConfidence: number;
}

/** Valores iniciais, a ajustar nas partidas reais (tarefa 12). */
export const defaultTrackerConfig: TrackerConfig = {
  stableFrames: 4,
  giveUpFrames: 12,
  maxMissedFrames: 8,
  stillDistance: 0.01,
  matchDistance: 0.12,
  minConfidence: 0.6,
};
