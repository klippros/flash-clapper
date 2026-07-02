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

const getMissingDevicesMessage = (
  cameras: MediaDeviceOption[],
  microphones: MediaDeviceOption[],
): string | null => {
  if (cameras.length === 0 && microphones.length === 0) {
    return 'No camera or microphone was found. Connect a device and try again.'
  }

  if (cameras.length === 0) {
    return 'No camera was found. Connect a webcam and try again.'
  }

  if (microphones.length === 0) {
    return 'No microphone was found. Connect a microphone and try again.'
  }

  return null
}

export const useMediaDevices = ({ active }: UseMediaDevicesOptions) => {
  const streamRef = useRef<MediaStream | null>(null)
  const permissionStateRef = useRef<MediaPermissionState>('idle')
  const [permissionState, setPermissionState] = useState<MediaPermissionState>('idle')
  const [videoDevices, setVideoDevices] = useState<MediaDeviceOption[]>([])
  const [audioDevices, setAudioDevices] = useState<MediaDeviceOption[]>([])
  const [selectedVideoDeviceId, setSelectedVideoDeviceId] = useState('')
  const [selectedAudioDeviceId, setSelectedAudioDeviceId] = useState('')
  const [stream, setStream] = useState<MediaStream | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [isPreviewReady, setIsPreviewReady] = useState(false)

  permissionStateRef.current = permissionState

  const stopStream = useCallback(() => {
    streamRef.current?.getTracks().forEach((track) => {
      track.onended = null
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

    if (permissionStateRef.current === 'granted') {
      const missingDevicesMessage = getMissingDevicesMessage(cameras, microphones)

      if (missingDevicesMessage !== null) {
        setError(missingDevicesMessage)
      } else {
        setError((current) => {
          const missingDeviceMessages = [
            'No camera or microphone was found. Connect a device and try again.',
            'No camera was found. Connect a webcam and try again.',
            'No microphone was found. Connect a microphone and try again.',
          ]

          return current !== null && missingDeviceMessages.includes(current) ? null : current
        })
      }
    }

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

      nextStream.getTracks().forEach((track) => {
        track.onended = () => {
          const message =
            track.kind === 'video'
              ? 'Your camera was disconnected. Reconnect it or choose another device.'
              : 'Your microphone was disconnected. Reconnect it or choose another device.'
          setError(message)
          stopStream()
        }
      })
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
        setError(
          'Could not open the selected camera or microphone. It may have been unplugged — try another device.',
        )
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
    videoDevices.length > 0 &&
    audioDevices.length > 0 &&
    Boolean(selectedVideoDeviceId) &&
    Boolean(selectedAudioDeviceId) &&
    Boolean(stream) &&
    isPreviewReady

  const hasRequiredDevices = videoDevices.length > 0 && audioDevices.length > 0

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
    hasRequiredDevices,
    requestAccess,
    refreshDevices,
    setSelectedVideoDeviceId,
    setSelectedAudioDeviceId,
    setIsPreviewReady,
  }
}
