import { Box, Flex, Stack, Text } from '@chakra-ui/react'
import type { ChangeEvent, RefObject } from 'react'
import type { useMediaDevices } from '../../hooks/useMediaDevices'
import type { TestResult } from '../../types/latency'
import { deviceSelectStyle } from '../deviceSelectStyle'
import { AudioLevelMeter, BrightnessMeter, MicThresholdControl } from '../LevelMeters'
import { TestResults } from '../TestResults/TestResults'
import { VideoPreview } from '../VideoPreview'

export interface TestWorkspacePanelProps {
  media: ReturnType<typeof useMediaDevices>
  videoRef: RefObject<HTMLVideoElement | null>
  micThreshold: number
  onMicThresholdChange: (threshold: number) => void
  brightness: { brightness: number; recentPeak: number; environmentZone: 'perfect' | 'ok' | 'bad' }
  audio: { level: number; recentPeak: number }
  testResults: TestResult[]
  onDeleteResult: (id: string) => void
}

export const TestWorkspacePanel = ({
  media,
  videoRef,
  micThreshold,
  onMicThresholdChange,
  brightness,
  audio,
  testResults,
  onDeleteResult,
}: TestWorkspacePanelProps) => {
  const {
    videoDevices,
    audioDevices,
    selectedVideoDeviceId,
    selectedAudioDeviceId,
    error,
    setSelectedVideoDeviceId,
    setSelectedAudioDeviceId,
  } = media

  return (
    <Stack gap={5}>
      <Flex direction={{ base: 'column', sm: 'row' }} gap={4} align="flex-start">
        <Box flex={{ base: 'none', sm: '0 1 50%' }} maxW="50%" w="full" alignSelf="flex-start">
          <VideoPreview videoRef={videoRef} />
        </Box>

        <Stack flex="1" w="full" gap={3}>
          <Stack gap={1}>
            <Text color="whiteAlpha.700" fontSize="xs" fontWeight={600}>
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

          <Stack gap={1}>
            <Text color="whiteAlpha.700" fontSize="xs" fontWeight={600}>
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
      </Flex>

      {error !== null && (
        <Text color="red.300" fontSize="sm" lineHeight="1.55">
          {error}
        </Text>
      )}

      <Stack gap={4}>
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

      <TestResults results={testResults} onDeleteResult={onDeleteResult} />
    </Stack>
  )
}
