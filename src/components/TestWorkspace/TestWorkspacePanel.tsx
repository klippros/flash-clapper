import { Button, Box, Flex, Stack, Text } from '@chakra-ui/react'
import type { ChangeEvent, RefObject } from 'react'
import type { useMediaDevices } from '../../hooks/useMediaDevices'
import type { LatencyTestMeasurement, LatencyTestPhase, TestResult } from '../../types/latency'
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
  phase: LatencyTestPhase
  result: LatencyTestMeasurement | null
  errorMessage: string | null
  isBusy: boolean
  testResults: TestResult[]
  onDeleteResult: (id: string) => void
  onArmTest: () => void
  onStartAnotherTest: () => void
}

const formatLatency = (value: number | null) => (value === null ? '—' : `${Math.round(value)} ms`)

const getStatusText = (
  phase: LatencyTestPhase,
  result: LatencyTestMeasurement | null,
  errorMessage: string | null,
) => {
  if (phase === 'idle') {
    return 'Run a test, then click your mouse anywhere on screen.'
  }

  if (phase === 'armed') {
    return 'Click your mouse now.'
  }

  if (phase === 'detecting') {
    return 'Detecting spikes…'
  }

  if (result === null) {
    return null
  }

  if (phase === 'complete') {
    return `Last test — video ${formatLatency(result.videoLatencyMs)}, audio ${formatLatency(result.audioLatencyMs)}`
  }

  return errorMessage ?? 'Test incomplete.'
}

export const TestWorkspacePanel = ({
  media,
  videoRef,
  micThreshold,
  onMicThresholdChange,
  brightness,
  audio,
  phase,
  result,
  errorMessage,
  isBusy,
  testResults,
  onDeleteResult,
  onArmTest,
  onStartAnotherTest,
}: TestWorkspacePanelProps) => {
  const {
    videoDevices,
    audioDevices,
    selectedVideoDeviceId,
    selectedAudioDeviceId,
    error,
    canContinue,
    setSelectedVideoDeviceId,
    setSelectedAudioDeviceId,
  } = media

  const statusText = getStatusText(phase, result, errorMessage)

  return (
    <Stack gap={5}>
      <Flex direction={{ base: 'column', sm: 'row' }} gap={4} align="flex-start">
        <Box flexShrink={0} alignSelf="flex-start">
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

      <Flex
        direction={{ base: 'column', sm: 'row' }}
        gap={3}
        align={{ base: 'stretch', sm: 'center' }}
        justify="space-between"
      >
        {statusText !== null && (
          <Text
            color={phase === 'armed' ? 'white' : 'whiteAlpha.800'}
            fontSize="sm"
            fontWeight={phase === 'armed' ? 600 : 400}
            lineHeight="1.5"
            flex="1"
          >
            {statusText}
          </Text>
        )}

        <Flex gap={2} justify={{ base: 'stretch', sm: 'flex-end' }}>
          {(phase === 'complete' || phase === 'failed') && (
            <Button variant="emphasis" disabled={isBusy} onClick={onStartAnotherTest}>
              Start another test
            </Button>
          )}
          {(phase === 'idle' || phase === 'armed') && (
            <Button
              variant="emphasis"
              disabled={isBusy || !canContinue || phase === 'armed'}
              onClick={onArmTest}
            >
              {phase === 'armed' ? 'Waiting for click…' : 'Run test'}
            </Button>
          )}
        </Flex>
      </Flex>

      <TestResults results={testResults} onDeleteResult={onDeleteResult} />
    </Stack>
  )
}
