export interface Metrics {
  analyzed: number;
  dropped: number;
  lastMs: number;
  detections: number;
  errors: number;
  lastError?: string;
  /** Linhas extras que outras partes podem acrescentar ao painel. */
  extra: Record<string, string | number>;
}

export const emptyMetrics: Metrics = { analyzed: 0, dropped: 0, lastMs: 0, detections: 0, errors: 0, extra: {} };
