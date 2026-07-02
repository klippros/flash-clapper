export type LatencyTestPhase = 'idle' | 'armed' | 'detecting' | 'complete' | 'failed'

export interface LatencyTestMeasurement {
  videoLatencyMs: number | null
  audioLatencyMs: number | null
  totalDurationMs: number
}
