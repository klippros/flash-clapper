import type { RefObject } from 'react'
import { getPeakAudioLevel } from './audio'
import { BRIGHTNESS_SPIKE_DELTA, sampleVideoBrightness } from './brightness'
import { now } from './timing'

export const DETECTION_TIMEOUT_MS = 2000
export const FLASH_MIN_DURATION_MS = 100

export type FinishLatencyTest = (
  startTime: number,
  videoLatencyMs: number | null,
  audioLatencyMs: number | null,
  timedOut: boolean,
) => void

export interface LatencyDetectionRefs {
  videoRef: RefObject<HTMLVideoElement | null>
  contextRef: RefObject<CanvasRenderingContext2D | null>
  analyserRef: RefObject<AnalyserNode | null>
  isDetectingRef: RefObject<boolean>
  detectionFrameId: { id: number }
  detectionTimeoutRef: RefObject<number>
}

export const beginLatencyDetection = (
  refs: LatencyDetectionRefs,
  micThreshold: number,
  baseline: number,
  onFinish: FinishLatencyTest,
) => {
  const startTime = now()
  const brightnessThreshold = baseline + BRIGHTNESS_SPIKE_DELTA
  let videoLatencyMs: number | null = null
  let audioLatencyMs: number | null = null

  const timeoutId = window.setTimeout(() => {
    if (!refs.isDetectingRef.current) {
      return
    }

    onFinish(startTime, videoLatencyMs, audioLatencyMs, true)
  }, DETECTION_TIMEOUT_MS)
  refs.detectionTimeoutRef.current = timeoutId

  const detect = () => {
    if (!refs.isDetectingRef.current) {
      return
    }

    const video = refs.videoRef.current
    const sampleContext = refs.contextRef.current
    const analyser = refs.analyserRef.current
    const currentTime = now()

    if (videoLatencyMs === null && video !== null && sampleContext !== null) {
      const brightness = sampleVideoBrightness(video, sampleContext)

      if (brightness !== null && brightness >= brightnessThreshold) {
        videoLatencyMs = currentTime - startTime
      }
    }

    if (audioLatencyMs === null && analyser !== null) {
      const level = getPeakAudioLevel(analyser)

      if (level > micThreshold) {
        audioLatencyMs = currentTime - startTime
      }
    }

    if (videoLatencyMs !== null && audioLatencyMs !== null) {
      window.clearTimeout(timeoutId)
      refs.detectionTimeoutRef.current = 0
      onFinish(startTime, videoLatencyMs, audioLatencyMs, false)
      return
    }

    refs.detectionFrameId.id = requestAnimationFrame(detect)
  }

  refs.detectionFrameId.id = requestAnimationFrame(detect)
}
