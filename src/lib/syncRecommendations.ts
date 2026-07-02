import { median } from './stats'
import type { TestResult } from '../types/latency'

export type SyncConfidence = 'low' | 'medium' | 'high'

export interface SyncRecommendationInput {
  results: TestResult[]
}

export interface SyncRecommendations {
  medianVideoMs: number
  medianAudioMs: number
  videoOffsetMs: number
  audioOffsetMs: number
  relativeAudioMs: number
  confidence: SyncConfidence
  confidenceNote: string | null
}

const countOutliers = (results: TestResult[]) =>
  results.filter((result) => result.flags.videoOutlier || result.flags.audioOutlier).length

const getConfidence = (testCount: number, outlierCount: number): SyncConfidence => {
  const outlierRate = testCount === 0 ? 0 : outlierCount / testCount

  if (testCount >= 5 && outlierRate <= 0.2) {
    return 'high'
  }

  if (testCount >= 3 && outlierRate <= 0.4) {
    return 'medium'
  }

  return 'low'
}

const getConfidenceNote = (
  confidence: SyncConfidence,
  testCount: number,
  outlierCount: number,
): string | null => {
  if (confidence === 'high') {
    return null
  }

  if (testCount < 3) {
    return 'Run at least three tests before applying these offsets in your streaming software.'
  }

  if (testCount < 5) {
    return 'Five or more consistent tests will give more reliable sync offsets.'
  }

  if (outlierCount > 0) {
    return 'Some tests were flagged as outliers. Remove them or run more tests before syncing.'
  }

  return 'Treat these offsets as a starting point and fine-tune by ear if needed.'
}

export const buildSyncRecommendations = ({
  results,
}: SyncRecommendationInput): SyncRecommendations | null => {
  if (results.length === 0) {
    return null
  }

  const videoValues = results.map((result) => result.videoLatencyMs)
  const audioValues = results.map((result) => result.audioLatencyMs)
  const medianVideoMs = median(videoValues)
  const medianAudioMs = median(audioValues)
  const outlierCount = countOutliers(results)
  const confidence = getConfidence(results.length, outlierCount)
  const confidenceNote = getConfidenceNote(confidence, results.length, outlierCount)

  return {
    medianVideoMs,
    medianAudioMs,
    videoOffsetMs: Math.round(medianVideoMs),
    audioOffsetMs: Math.round(medianAudioMs),
    relativeAudioMs: Math.round(medianAudioMs - medianVideoMs),
    confidence,
    confidenceNote,
  }
}
