import { Button, Flex, Heading, Stack, Text } from '@chakra-ui/react'
import { useEffect, useRef } from 'react'
import { useAudioAnalyser } from '../hooks/useAudioAnalyser'
import { useBrightnessAnalyser } from '../hooks/useBrightnessAnalyser'
import type { useMediaDevices } from '../hooks/useMediaDevices'
import { AudioLevelMeter } from './LevelMeters/AudioLevelMeter'
import { BrightnessMeter } from './LevelMeters/BrightnessMeter'
import { MicThresholdControl } from './LevelMeters/MicThresholdControl'
import { PrivacyCallout } from './PrivacyCallout'
import { VideoPreview } from './VideoPreview'

export interface CalibrationPanelProps {
  media: ReturnType<typeof useMediaDevices>
  micThreshold: number
  onMicThresholdChange: (threshold: number) => void
  onBack: () => void
  onContinue: () => void
}

export const CalibrationPanel = ({
  media,
  micThreshold,
  onMicThresholdChange,
  onBack,
  onContinue,
}: CalibrationPanelProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { stream } = media

  const audio = useAudioAnalyser({ stream, active: stream !== null })
  const brightness = useBrightnessAnalyser({ videoRef, active: stream !== null })

  useEffect(() => {
    const video = videoRef.current

    if (video === null) {
      return undefined
    }

    video.srcObject = stream

    return undefined
  }, [stream])

  return (
    <Stack gap={8} maxW="720px" w="full" mx="auto">
      <Stack gap={3}>
        <Heading as="h1" size="2xl" color="white" fontFamily="Archivo Black, sans-serif">
          Calibrate your levels
        </Heading>
        <Text color="whiteAlpha.800" fontSize="md" lineHeight="1.65">
          Check that your camera sees a dark room and your microphone picks up mouse clicks. Adjust
          the threshold before running tests.
        </Text>
      </Stack>

      <VideoPreview videoRef={videoRef} />

      <Stack gap={6}>
        <BrightnessMeter
          brightness={brightness.brightness}
          recentPeak={brightness.recentPeak}
          environmentZone={brightness.environmentZone}
        />
        <AudioLevelMeter
          level={audio.level}
          recentPeak={audio.recentPeak}
          threshold={micThreshold}
        />
        <MicThresholdControl threshold={micThreshold} onThresholdChange={onMicThresholdChange} />
      </Stack>

      <PrivacyCallout variant="compact" />

      <Flex direction={{ base: 'column-reverse', sm: 'row' }} gap={3} justify="space-between">
        <Button variant="cancel" onClick={onBack}>
          Back
        </Button>
        <Button variant="emphasis" size="lg" onClick={onContinue}>
          Continue to test
        </Button>
      </Flex>
    </Stack>
  )
}
