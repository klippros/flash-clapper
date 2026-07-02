import { useCallback, useEffect, useRef, useState } from 'react'

export type MediaPermissionState = 'idle' | 'requesting' | 'granted' | 'denied'

export interface MediaDeviceOption {
  deviceId: string
  label: string
}

export interface UseMediaDevicesOptions {
  active: boolean
}

const defaultDeviceLabel = (kind: MediaDeviceInfo['kind'], index: number) => {
  if (kind === 'videoinput') {
    return `Camera ${index + 1}`
  }

  return `Microphone ${index + 1}`
}

const toDeviceOptions = (devices: MediaDeviceInfo[], kind: MediaDeviceInfo['kind']) =>
  devices
    .filter((device) => device.kind === kind)
    .map((device, index) => ({
      deviceId: device.deviceId,
      label: device.label || defaultDeviceLabel(kind, index),
    }))

export const useMediaDevices = ({ active }: UseMediaDevicesOptions) => {
  const streamRef = useRef<MediaStream | null>(null)
  const [permissionState, setPermissionState] = useState<MediaPermissionState>('idle')
  const [videoDevices, setVideoDevices] = useState<MediaDeviceOption[]>([])
  const [audioDevices, setAudioDevices] = useState<MediaDeviceOption[]>([])
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] = useState('')
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState('')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPreviewReady, setIsPreviewReady] = useState(false)

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => {
      track.stop()
    })
    streamRef.current = null
    setStream(null)
    setIsPreviewReady(false)
  }, [])

  const refreshDevices = useCallback(async () => {
    const devices = await navigator.mediaDevices.enumerateDevices()
    const cameras = toDeviceOptions(devices, 'videoinput')
    const microphones = toDeviceOptions(devices, 'audioinput')

    setVideoDevices(cameras)
    setAudioDevices(microphones)

    setSelectedVideoDeviceId((current) => {
      if (current && cameras.some((device) => device.deviceId === current)) {
        return current
      }

      return cameras[0]?.deviceId ?? ''
    })
    setSelectedAudioDeviceId((current) => {
      if (current && microphones.some((device) => device.deviceId === current)) {
        return current
      }

      return microphones[0]?.deviceId ?? ''
    })
  }, [])

  const bindStream = useCallback(
    async (videoDeviceId: string, audioDeviceId: string) => {
      if (!videoDeviceId || !audioDeviceId) {
        return
      }

      stopStream()
      setIsPreviewReady(false)

      const nextStream = await navigator.mediaDevices.getUserMedia({
        video: { deviceId: { exact: videoDeviceId } },
        audio: { deviceId: { exact: audioDeviceId } },
      })

      streamRef.current = nextStream
      setStream(nextStream)
      setPermissionState('granted')
      setError(null)
    },
    [stopStream],
  )

  const requestAccess = useCallback(async () => {
    if (
      navigator.mediaDevices === undefined ||
      typeof navigator.mediaDevices.getUserMedia !== 'function'
    ) {
      setError('Your browser does not support camera or microphone access.')
      setPermissionState('denied')
      return
    }

    setPermissionState('requesting')
    setError(null)

    try {
      const initialStream = await navigator.mediaDevices.getUserMedia({
        video: true,
        audio: true,
      })

      initialStream.getTracks().forEach((track) => {
        track.stop()
      })

      await refreshDevices()
      setPermissionState('granted')
    } catch {
      setPermissionState('denied')
      setError(
        'Camera and microphone access was denied. Allow access in your browser settings and try again.',
      )
    }
  }, [refreshDevices])

  useEffect(() => {
    if (!active) {
      stopStream()
      setPermissionState('idle')
      setError(null)
      return undefined
    }

    const handleDeviceChange = () => {
      void refreshDevices()
    }

    navigator.mediaDevices?.addEventListener('devicechange', handleDeviceChange)

    return () => {
      navigator.mediaDevices?.removeEventListener('devicechange', handleDeviceChange)
    }
  }, [active, refreshDevices, stopStream])

  useEffect(() => {
    if (!active || permissionState !== 'granted') {
      return undefined
    }

    if (selectedVideoDeviceId === '' || selectedAudioDeviceId === '') {
      return undefined
    }

    const openStream = async () => {
      try {
        await bindStream(selectedVideoDeviceId, selectedAudioDeviceId)
      } catch {
        setError('Could not open the selected camera or microphone. Try another device.')
        stopStream()
      }
    }

    void openStream()

    return undefined
  }, [
    active,
    bindStream,
    permissionState,
    selectedAudioDeviceId,
    selectedVideoDeviceId,
    stopStream,
  ])

  useEffect(
    () => () => {
      stopStream()
    },
    [stopStream],
  )

  const canContinue =
    permissionState === 'granted' &&
    Boolean(selectedVideoDeviceId) &&
    Boolean(selectedAudioDeviceId) &&
    Boolean(stream) &&
    isPreviewReady

  return {
    permissionState,
    videoDevices,
    audioDevices,
    selectedVideoDeviceId,
    selectedAudioDeviceId,
    stream,
    error,
    isPreviewReady,
    canContinue,
    requestAccess,
    setSelectedVideoDeviceId,
    setSelectedAudioDeviceId,
    setIsPreviewReady,
  }
}
