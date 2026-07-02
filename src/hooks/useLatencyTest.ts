import { useCallback, useEffect, useMemo, useRef, useState } from 'react'
import type { RefObject } from 'react'
import {
  BASELINE_FRAME_COUNT,
  sampleVideoBrightness,
  SAMPLE_HEIGHT,
  SAMPLE_WIDTH,
} from '../lib/brightness'
import { median } from '../lib/stats'
import { beginLatencyDetection, FLASH_MIN_DURATION_MS } from '../lib/latencyDetection'
import type { FinishLatencyTest } from '../lib/latencyDetection'
import { now } from '../lib/timing'
import type { LatencyTestMeasurement, LatencyTestPhase } from '../types/latency'

export interface UseLatencyTestOptions {
  stream: MediaStream | null
  videoRef: RefObject<HTMLVideoElement | null>
  micThreshold: number
  active: boolean
}

export const useLatencyTest = ({
  stream,
  videoRef,
  micThreshold,
  active,
}: UseLatencyTestOptions) => {
  const [phase, setPhase] = useState<LatencyTestPhase>('idle')
  const [flashVisible, setFlashVisible] = useState(false)
  const [result, setResult] = useState<LatencyTestMeasurement | null>(null)
  const [errorMessage, setErrorMessage] = useState<string | null>(null)

  const phaseRef = useRef<LatencyTestPhase>('idle')
  const baselineRef = useRef(0)
  const recentFramesRef = useRef<number[]>([])
  const audioContextRef = useRef<AudioContext | null>(null)
  const analyserRef = useRef<AnalyserNode | null>(null)
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const contextRef = useRef<CanvasRenderingContext2D | null>(null)
  const detectionFrameId = useMemo(() => ({ id: 0 }), [])
  const isDetectingRef = useRef(false)
  const detectionTimeoutRef = useRef(0)
  const flashHideTimeoutRef = useRef(0)
  const finishTestRef = useRef<FinishLatencyTest | null>(null)

  const setPhaseSafe = useCallback((nextPhase: LatencyTestPhase) => {
    phaseRef.current = nextPhase
    setPhase(nextPhase)
  }, [])

  const reset = useCallback(() => {
    cancelAnimationFrame(detectionFrameId.id)
    window.clearTimeout(detectionTimeoutRef.current)
    window.clearTimeout(flashHideTimeoutRef.current)
    detectionTimeoutRef.current = 0
    flashHideTimeoutRef.current = 0
    isDetectingRef.current = false
    setFlashVisible(false)
    setResult(null)
    setErrorMessage(null)
    setPhaseSafe('idle')
  }, [detectionFrameId, setPhaseSafe])

  const cancelTest = useCallback(() => {
    if (phaseRef.current !== 'armed' && phaseRef.current !== 'detecting') {
      return
    }

    cancelAnimationFrame(detectionFrameId.id)
    window.clearTimeout(detectionTimeoutRef.current)
    window.clearTimeout(flashHideTimeoutRef.current)
    detectionTimeoutRef.current = 0
    flashHideTimeoutRef.current = 0
    isDetectingRef.current = false
    setFlashVisible(false)
    setResult(null)
    setErrorMessage(null)
    setPhaseSafe('idle')
  }, [detectionFrameId, setPhaseSafe])

  useEffect(() => {
    if (!active || stream === null) {
      reset()
      return undefined
    }

    const canvas = document.createElement('canvas')
    canvas.width = SAMPLE_WIDTH
    canvas.height = SAMPLE_HEIGHT
    const context = canvas.getContext('2d', { willReadFrequently: true })

    if (context === null) {
      return undefined
    }

    canvasRef.current = canvas
    contextRef.current = context

    const audioTracks = stream.getAudioTracks()
    let source: MediaStreamAudioSourceNode | null = null
    let monitorFrameId = 0

    if (audioTracks.length > 0) {
      const audioContext = new AudioContext()
      source = audioContext.createMediaStreamSource(stream)
      const analyser = audioContext.createAnalyser()
      analyser.fftSize = 2048
      source.connect(analyser)
      audioContextRef.current = audioContext
      analyserRef.current = analyser
    }

    const audioContext = audioContextRef.current

    const monitorBaseline = () => {
      if (phaseRef.current !== 'idle' && phaseRef.current !== 'armed') {
        monitorFrameId = requestAnimationFrame(monitorBaseline)
        return
      }

      const video = videoRef.current
      const sampleContext = contextRef.current

      if (video !== null && sampleContext !== null) {
        const brightness = sampleVideoBrightness(video, sampleContext)

        if (brightness !== null) {
          const recentFrames = recentFramesRef.current
          recentFrames.push(brightness)

          if (recentFrames.length > BASELINE_FRAME_COUNT) {
            recentFrames.shift()
          }

          baselineRef.current = median(recentFrames)
        }
      }

      monitorFrameId = requestAnimationFrame(monitorBaseline)
    }

    monitorFrameId = requestAnimationFrame(monitorBaseline)

    return () => {
      cancelAnimationFrame(monitorFrameId)
      cancelAnimationFrame(detectionFrameId.id)
      source?.disconnect()
      void audioContext?.close()
      audioContextRef.current = null
      analyserRef.current = null
      canvasRef.current = null
      contextRef.current = null
    }
  }, [active, detectionFrameId, reset, stream, videoRef])

  const finishTest = useCallback(
    (
      startTime: number,
      videoLatencyMs: number | null,
      audioLatencyMs: number | null,
      timedOut: boolean,
    ) => {
      if (!isDetectingRef.current) {
        return
      }

      isDetectingRef.current = false
      cancelAnimationFrame(detectionFrameId.id)
      window.clearTimeout(detectionTimeoutRef.current)

      const hideFlash = () => {
        setFlashVisible(false)
        const totalDurationMs = now() - startTime

        if (videoLatencyMs !== null && audioLatencyMs !== null) {
          setResult({ videoLatencyMs, audioLatencyMs, totalDurationMs })
          setErrorMessage(null)
          setPhaseSafe('complete')
          return
        }

        setResult({
          videoLatencyMs,
          audioLatencyMs,
          totalDurationMs,
        })
        setErrorMessage(
          timedOut
            ? 'No spike detected. Check that the room is dark and your mic threshold is set correctly.'
            : 'Could not measure one or both signals.',
        )
        setPhaseSafe('failed')
      }

      const elapsed = now() - startTime

      if (elapsed >= FLASH_MIN_DURATION_MS) {
        hideFlash()
        return
      }

      flashHideTimeoutRef.current = window.setTimeout(hideFlash, FLASH_MIN_DURATION_MS - elapsed)
    },
    [detectionFrameId, setPhaseSafe],
  )

  finishTestRef.current = finishTest

  const armTest = useCallback(
    async (options?: { fromResult?: boolean }) => {
      if (stream === null) {
        return
      }

      const fromResult = options?.fromResult === true

      if (fromResult) {
        if (phaseRef.current !== 'complete' && phaseRef.current !== 'failed') {
          return
        }

        cancelAnimationFrame(detectionFrameId.id)
        window.clearTimeout(detectionTimeoutRef.current)
        isDetectingRef.current = false
        setFlashVisible(false)
      } else if (phaseRef.current !== 'idle') {
        return
      }

      const audioContext = audioContextRef.current

      if (audioContext !== null && audioContext.state === 'suspended') {
        try {
          await audioContext.resume()
        } catch {
          setErrorMessage('Audio could not start. Click "Start test" again.')
          setPhaseSafe('idle')
          return
        }

        if (audioContext.state === 'suspended') {
          setErrorMessage('Audio could not start. Click "Start test" again.')
          setPhaseSafe('idle')
          return
        }
      }

      setResult(null)
      setErrorMessage(null)
      setPhaseSafe('armed')
    },
    [detectionFrameId, setPhaseSafe, stream],
  )

  const startAnotherTest = useCallback(() => armTest({ fromResult: true }), [armTest])

  useEffect(() => {
    if (!active || phase !== 'armed') {
      return undefined
    }

    const handleMouseDown = (event: MouseEvent) => {
      if (phaseRef.current !== 'armed') {
        return
      }

      event.preventDefault()
      setPhaseSafe('detecting')
      setFlashVisible(true)
      isDetectingRef.current = true

      beginLatencyDetection(
        {
          videoRef,
          contextRef,
          analyserRef,
          isDetectingRef,
          detectionFrameId,
          detectionTimeoutRef,
        },
        micThreshold,
        baselineRef.current,
        (startTime, videoLatencyMs, audioLatencyMs, timedOut) => {
          finishTestRef.current?.(startTime, videoLatencyMs, audioLatencyMs, timedOut)
        },
      )
    }

    window.addEventListener('mousedown', handleMouseDown)

    return () => {
      window.removeEventListener('mousedown', handleMouseDown)
    }
  }, [active, detectionFrameId, micThreshold, phase, setPhaseSafe, videoRef])

  useEffect(() => {
    if (!active || (phase !== 'armed' && phase !== 'detecting')) {
      return undefined
    }

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key !== 'Escape') {
        return
      }

      event.preventDefault()
      cancelTest()
    }

    window.addEventListener('keydown', handleKeyDown)

    return () => {
      window.removeEventListener('keydown', handleKeyDown)
    }
  }, [active, cancelTest, phase])

  return {
    phase,
    flashVisible,
    result,
    errorMessage,
    armTest,
    startAnotherTest,
  }
}
