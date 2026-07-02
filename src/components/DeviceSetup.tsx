import { Box, Button, Flex, Heading, Stack, Text } from '@chakra-ui/react'
import type { ChangeEvent } from 'react'
import { useEffect, useRef } from 'react'
import type { useMediaDevices } from '../hooks/useMediaDevices'
import { PrivacyCallout } from './PrivacyCallout'

export interface DeviceSetupProps {
  media: ReturnType<typeof useMediaDevices>
  onBack: () => void
  onContinue: () => void
}

const deviceSelectStyle = {
  width: '100%',
  padding: '10px 12px',
  borderRadius: '6px',
  border: '1px solid rgba(255, 255, 255, 0.6)',
  background: 'rgba(255, 255, 255, 0.05)',
  color: 'white',
  fontSize: '0.875rem',
  lineHeight: 1.4,
  cursor: 'pointer',
} as const

export const DeviceSetup = ({ media, onBack, onContinue }: DeviceSetupProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)

  const {
    permissionState,
    videoDevices,
    audioDevices,
    selectedVideoDeviceId,
    selectedAudioDeviceId,
    stream,
    error,
    canContinue,
    requestAccess,
    setSelectedVideoDeviceId,
    setSelectedAudioDeviceId,
    setIsPreviewReady,
  } = media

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

  return (
    <Stack gap={8} maxW="720px" w="full" mx="auto">
      <Stack gap={3}>
        <Heading as="h1" size="2xl" color="white" fontFamily="Archivo Black, sans-serif">
          Choose your devices
        </Heading>
        <Text color="whiteAlpha.800" fontSize="md" lineHeight="1.65">
          Pick the webcam and microphone you use for streaming. We need permission before device
          names can be shown.
        </Text>
      </Stack>

      {permissionState === 'idle' && (
        <Stack gap={4}>
          <PrivacyCallout />
          <Flex justify="center">
            <Button variant="emphasis" size="lg" onClick={() => void requestAccess()}>
              Allow camera and microphone
            </Button>
          </Flex>
        </Stack>
      )}

      {permissionState === 'requesting' && (
        <Text color="whiteAlpha.700" fontSize="sm" textAlign="center">
          Waiting for permission…
        </Text>
      )}

      {permissionState === 'denied' && (
        <Stack gap={4}>
          <Box
            borderWidth="1px"
            borderColor="red.400"
            borderRadius="lg"
            bg="whiteAlpha.50"
            px={4}
            py={3}
          >
            <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.55">
              {error}
            </Text>
          </Box>
          <Flex justify="center">
            <Button variant="emphasis" onClick={() => void requestAccess()}>
              Try again
            </Button>
          </Flex>
        </Stack>
      )}

      {permissionState === 'granted' && (
        <Stack gap={6}>
          <Box
            overflow="hidden"
            borderRadius="lg"
            borderWidth="1px"
            borderColor="whiteAlpha.200"
            bg="black"
            aspectRatio="16 / 9"
          >
            <video
              ref={videoRef}
              autoPlay
              muted
              playsInline
              style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
            />
          </Box>

          <Stack gap={4}>
            <Stack gap={2}>
              <Text color="whiteAlpha.800" fontSize="sm" fontWeight={600}>
                Camera
              </Text>
              <select
                value={selectedVideoDeviceId}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                  setSelectedVideoDeviceId(event.target.value)
                }}
                style={deviceSelectStyle}
              >
                {videoDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label}
                  </option>
                ))}
              </select>
            </Stack>

            <Stack gap={2}>
              <Text color="whiteAlpha.800" fontSize="sm" fontWeight={600}>
                Microphone
              </Text>
              <select
                value={selectedAudioDeviceId}
                onChange={(event: ChangeEvent<HTMLSelectElement>) => {
                  setSelectedAudioDeviceId(event.target.value)
                }}
                style={deviceSelectStyle}
              >
                {audioDevices.map((device) => (
                  <option key={device.deviceId} value={device.deviceId}>
                    {device.label}
                  </option>
                ))}
              </select>
            </Stack>
          </Stack>

          {error !== null && (
            <Text color="red.300" fontSize="sm" lineHeight="1.55">
              {error}
            </Text>
          )}
        </Stack>
      )}

      <Flex direction={{ base: 'column-reverse', sm: 'row' }} gap={3} justify="space-between">
        <Button variant="cancel" onClick={onBack}>
          Back
        </Button>
        {permissionState === 'granted' && (
          <Button variant="emphasis" size="lg" disabled={!canContinue} onClick={onContinue}>
            Continue
          </Button>
        )}
      </Flex>
    </Stack>
  )
}
