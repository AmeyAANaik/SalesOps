export interface MockApiConfig {
  latencyMs: number;
  errorRate: number; // 0..1
}

function numberFromSessionStorage(key: string, fallback: number): number {
  try {
    const raw = sessionStorage.getItem(key);
    if (raw === null || raw === undefined || raw === '') return fallback;
    const n = Number(raw);
    return Number.isFinite(n) ? n : fallback;
  } catch {
    return fallback;
  }
}

export function getMockApiConfig(): MockApiConfig {
  return {
    latencyMs: numberFromSessionStorage('so_mock_latency_ms', 150),
    errorRate: numberFromSessionStorage('so_mock_error_rate', 0),
  };
}
