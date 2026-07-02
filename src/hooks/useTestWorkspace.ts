import { useEffect, useRef } from 'react'
import { useAudioAnalyser } from './useAudioAnalyser'
import { useBrightnessAnalyser } from './useBrightnessAnalyser'
import { useLatencyTest } from './useLatencyTest'
import type { useMediaDevices } from './useMediaDevices'
import { useVideoPreview } from './useVideoPreview'

export const useTestWorkspace = (
  media: ReturnType<typeof useMediaDevices>,
  micThreshold: number,
  onTestComplete: (videoLatencyMs: number, audioLatencyMs: number) => void,
) => {
  const lastReportedRef = useRef<string | null>(null)
  const { permissionState, stream, setIsPreviewReady } = media
  const videoRef = useVideoPreview(stream, setIsPreviewReady)

  const audio = useAudioAnalyser({ stream, active: stream !== null })
  const brightness = useBrightnessAnalyser({ videoRef, active: stream !== null })
  const latencyTest = useLatencyTest({
    stream,
    videoRef,
    micThreshold,
    active: stream !== null,
  })

  const { phase, result, errorMessage, armTest, startAnotherTest } = latencyTest
  const isTestActive = phase === 'armed' || phase === 'detecting'
  const isBusy = isTestActive
  const isGranted = permissionState === 'granted'

  useEffect(() => {
    if (phase !== 'complete' || result === null) {
      return
    }

    if (result.videoLatencyMs === null || result.audioLatencyMs === null) {
      return
    }

    const reportKey = `${result.videoLatencyMs}-${result.audioLatencyMs}-${result.totalDurationMs}`

    if (lastReportedRef.current === reportKey) {
      return
    }

    lastReportedRef.current = reportKey
    onTestComplete(result.videoLatencyMs, result.audioLatencyMs)
  }, [onTestComplete, phase, result])

  const handleStartAnotherTest = () => {
    lastReportedRef.current = null
    void startAnotherTest()
  }

  return {
    videoRef,
    audio,
    brightness,
    phase,
    result,
    errorMessage,
    isBusy,
    isTestActive,
    isGranted,
    armTest,
    handleStartAnotherTest,
  }
}
