import { isOutlier } from './stats'
import type { TestResult } from '../types/latency'

export const annotateOutliers = (results: TestResult[]): TestResult[] => {
  const videoValues = results.map((result) => result.videoLatencyMs)
  const audioValues = results.map((result) => result.audioLatencyMs)

  return results.map((result) => ({
    ...result,
    flags: {
      videoOutlier: isOutlier(result.videoLatencyMs, videoValues),
      audioOutlier: isOutlier(result.audioLatencyMs, audioValues),
    },
  }))
}

export const removeTestResult = (results: TestResult[], id: string): TestResult[] =>
  annotateOutliers(results.filter((result) => result.id !== id))

export const appendTestResult = (results: TestResult[], result: TestResult): TestResult[] =>
  annotateOutliers([...results, result])

export const getNextTestIndex = (results: TestResult[]): number =>
  results.reduce((max, result) => Math.max(max, result.index), 0) + 1
