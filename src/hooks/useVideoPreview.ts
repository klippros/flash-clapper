import { useEffect, useRef } from 'react'
import type { RefObject } from 'react'

export const useVideoPreview = (
  stream: MediaStream | null,
  setIsPreviewReady: (ready: boolean) => void,
): RefObject<HTMLVideoElement | null> => {
  const videoRef = useRef<HTMLVideoElement>(null)

  useEffect(() => {
    const video = videoRef.current

    if (video === null) {
      return undefined
    }

    video.srcObject = stream

    if (stream === null) {
      setIsPreviewReady(false)
      return undefined
    }

    const handleReady = () => {
      setIsPreviewReady(true)
    }

    video.addEventListener('loadeddata', handleReady)

    return () => {
      video.removeEventListener('loadeddata', handleReady)
    }
  }, [setIsPreviewReady, stream])

  return videoRef
}
