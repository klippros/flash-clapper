import { useEffect, useState } from 'react'
import type { RefObject } from 'react'
import {
  BASELINE_FRAME_COUNT,
  computeFrameLuminance,
  getEnvironmentZone,
  SAMPLE_HEIGHT,
  SAMPLE_WIDTH,
} from '../lib/brightness'
import { median } from '../lib/stats'
import type { EnvironmentZone } from '../lib/brightness'
import { createPeakHold } from '../lib/peakHold'

export interface UseBrightnessAnalyserOptions {
  videoRef: RefObject<HTMLVideoElement | null>
  active: boolean
}

export const useBrightnessAnalyser = ({ videoRef, active }: UseBrightnessAnalyserOptions) => {
  const [brightness, setBrightness] = useState(0)
  const [recentPeak, setRecentPeak] = useState(0)
  const [baseline, setBaseline] = useState(0)
  const [environmentZone, setEnvironmentZone] = useState<EnvironmentZone>('perfect')

  useEffect(() => {
    if (!active) {
      setBrightness(0)
      setRecentPeak(0)
      setBaseline(0)
      setEnvironmentZone('perfect')
      return undefined
    }

    const canvas = document.createElement('canvas')
    canvas.width = SAMPLE_WIDTH
    canvas.height = SAMPLE_HEIGHT
    const context = canvas.getContext('2d', { willReadFrequently: true })

    if (context === null) {
      return undefined
    }

    const peakHold = createPeakHold()
    const recentFrames: number[] = []
    let animationFrameId = 0

    const tick = () => {
      const video = videoRef.current

      if (video !== null && video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
        context.drawImage(video, 0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT)
        const imageData = context.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT)
        const nextBrightness = computeFrameLuminance(imageData)

        peakHold.push(nextBrightness)
        recentFrames.push(nextBrightness)

        if (recentFrames.length > BASELINE_FRAME_COUNT) {
          recentFrames.shift()
        }

        const nextBaseline = median(recentFrames)
        setBrightness(nextBrightness)
        setRecentPeak(peakHold.getRecentPeak())
        setBaseline(nextBaseline)
        setEnvironmentZone(getEnvironmentZone(nextBaseline))
      }

      animationFrameId = requestAnimationFrame(tick)
    }

    animationFrameId = requestAnimationFrame(tick)

    return () => {
      cancelAnimationFrame(animationFrameId)
    }
  }, [active, videoRef])

  return {
    brightness,
    recentPeak,
    baseline,
    environmentZone,
  }
}
