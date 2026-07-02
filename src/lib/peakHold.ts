export const PEAK_HOLD_WINDOW_MS = 3000

interface PeakSample {
  value: number
  timestamp: number
}

export const createPeakHold = () => {
  const samples: PeakSample[] = []

  const prune = (timestamp: number) => {
    const cutoff = timestamp - PEAK_HOLD_WINDOW_MS
    while (samples.length > 0 && samples[0].timestamp < cutoff) {
      samples.shift()
    }
  }

  return {
    push: (value: number, timestamp = performance.now()) => {
      samples.push({ value, timestamp })
      prune(timestamp)
    },
    getRecentPeak: (timestamp = performance.now()) => {
      prune(timestamp)
      if (samples.length === 0) {
        return 0
      }

      return Math.max(...samples.map((sample) => sample.value))
    },
  }
}
