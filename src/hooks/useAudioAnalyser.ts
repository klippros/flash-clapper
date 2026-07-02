import { useEffect, useRef, useState } from 'react'
import { getPeakAudioLevel } from '../lib/audio'
import { createPeakHold } from '../lib/peakHold'

export interface UseAudioAnalyserOptions {
  stream: MediaStream | null
  active: boolean
}

export const useAudioAnalyser = ({ stream, active }: UseAudioAnalyserOptions) => {
  const [level, setLevel] = useState(0)
  const [recentPeak, setRecentPeak] = useState(0)
  const levelRef = useRef(0)

  useEffect(() => {
    if (!active || stream === null) {
      setLevel(0)
      setRecentPeak(0)
      levelRef.current = 0
      return undefined
    }

    const audioTracks = stream.getAudioTracks()

    if (audioTracks.length === 0) {
      return undefined
    }

    const audioContext = new AudioContext()
    const source = audioContext.createMediaStreamSource(stream)
    const analyser = audioContext.createAnalyser()
    analyser.fftSize = 2048
    source.connect(analyser)

    const peakHold = createPeakHold()
    let animationFrameId = 0

    const tick = () => {
      const nextLevel = getPeakAudioLevel(analyser)
      peakHold.push(nextLevel)
      levelRef.current = nextLevel
      setLevel(nextLevel)
      setRecentPeak(peakHold.getRecentPeak())
      animationFrameId = requestAnimationFrame(tick)
    }

    const start = async () => {
      if (audioContext.state === 'suspended') {
        await audioContext.resume()
      }

      animationFrameId = requestAnimationFrame(tick)
    }

    void start()

    return () => {
      cancelAnimationFrame(animationFrameId)
      source.disconnect()
      void audioContext.close()
    }
  }, [active, stream])

  const isAboveThreshold = (threshold: number) => levelRef.current > threshold

  return {
    level,
    recentPeak,
    isAboveThreshold,
  }
}
