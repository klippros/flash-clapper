export type LatencyTestPhase = 'idle' | 'armed' | 'detecting' | 'complete' | 'failed'

export interface LatencyTestMeasurement {
  videoLatencyMs: number | null
  audioLatencyMs: number | null
  totalDurationMs: number
}

export interface TestResultFlags {
  videoOutlier: boolean
  audioOutlier: boolean
}

export interface TestResult {
  id: string
  index: number
  videoLatencyMs: number
  audioLatencyMs: number
  timestamp: number
  flags: TestResultFlags
}

export const createTestResult = (
  index: number,
  videoLatencyMs: number,
  audioLatencyMs: number,
): TestResult => ({
  id: crypto.randomUUID(),
  index,
  videoLatencyMs,
  audioLatencyMs,
  timestamp: Date.now(),
  flags: {
    videoOutlier: false,
    audioOutlier: false,
  },
})

export const formatTestLabel = (result: TestResult) =>
  `Test ${result.index} — video ${Math.round(result.videoLatencyMs)} ms, audio ${Math.round(result.audioLatencyMs)} ms`
