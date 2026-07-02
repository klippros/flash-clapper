import { Box, Button, Flex, Heading, Stack, Text } from '@chakra-ui/react'
import { useEffect, useRef } from 'react'
import { useLatencyTest } from '../hooks/useLatencyTest'
import type { useMediaDevices } from '../hooks/useMediaDevices'
import { FlashOverlay } from './FlashOverlay'
import { PrivacyCallout } from './PrivacyCallout'
import { VideoPreview } from './VideoPreview'

export interface LatencyTestPanelProps {
  media: ReturnType<typeof useMediaDevices>
  micThreshold: number
  onBack: () => void
}

const formatLatency = (value: number | null) => (value === null ? '—' : `${Math.round(value)} ms`)

export const LatencyTestPanel = ({ media, micThreshold, onBack }: LatencyTestPanelProps) => {
  const videoRef = useRef<HTMLVideoElement>(null)
  const { stream } = media

  const latencyTest = useLatencyTest({
    stream,
    videoRef,
    micThreshold,
    active: stream !== null,
  })

  useEffect(() => {
    const video = videoRef.current

    if (video === null) {
      return undefined
    }

    video.srcObject = stream

    return undefined
  }, [stream])

  const { phase, flashVisible, result, errorMessage, armTest, reset } = latencyTest
  const isBusy = phase === 'detecting'

  return (
    <>
      <FlashOverlay visible={flashVisible} />

      <Stack gap={8} maxW="720px" w="full" mx="auto">
        <Stack gap={3}>
          <Heading as="h1" size="2xl" color="white" fontFamily="Archivo Black, sans-serif">
            Run a latency test
          </Heading>
          <Text color="whiteAlpha.800" fontSize="md" lineHeight="1.65">
            Arm the test, then click your mouse anywhere. The screen flashes white instantly and we
            measure how long your camera and microphone take to pick it up.
          </Text>
        </Stack>

        <VideoPreview videoRef={videoRef} />

        <Box
          borderRadius="lg"
          borderWidth="1px"
          borderColor="whiteAlpha.200"
          bg="whiteAlpha.50"
          px={5}
          py={4}
        >
          {phase === 'idle' && (
            <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.6">
              Click <strong>Run test</strong>, then click your mouse as soon as you are ready.
            </Text>
          )}
          {phase === 'armed' && (
            <Text color="white" fontSize="md" fontWeight={600} lineHeight="1.6">
              Click your mouse now.
            </Text>
          )}
          {phase === 'detecting' && (
            <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.6">
              Detecting camera and microphone spikes…
            </Text>
          )}
          {(phase === 'complete' || phase === 'failed') && result !== null && (
            <Stack gap={3}>
              <Text color="white" fontSize="md" fontWeight={600}>
                {phase === 'complete' ? 'Test complete' : 'Test incomplete'}
              </Text>
              <Stack gap={1}>
                <Text color="whiteAlpha.900" fontSize="sm">
                  Video latency: {formatLatency(result.videoLatencyMs)}
                </Text>
                <Text color="whiteAlpha.900" fontSize="sm">
                  Audio latency: {formatLatency(result.audioLatencyMs)}
                </Text>
                <Text color="whiteAlpha.700" fontSize="xs">
                  Total duration: {Math.round(result.totalDurationMs)} ms
                </Text>
              </Stack>
              {errorMessage !== null && (
                <Text color="red.300" fontSize="sm" lineHeight="1.55">
                  {errorMessage}
                </Text>
              )}
            </Stack>
          )}
        </Box>

        <PrivacyCallout variant="compact" />

        <Flex direction={{ base: 'column-reverse', sm: 'row' }} gap={3} justify="space-between">
          <Button variant="cancel" disabled={isBusy} onClick={onBack}>
            Back
          </Button>

          <Flex gap={3} direction={{ base: 'column', sm: 'row' }}>
            {(phase === 'complete' || phase === 'failed') && (
              <Button variant="cta" disabled={isBusy} onClick={reset}>
                Run another test
              </Button>
            )}
            {(phase === 'idle' || phase === 'armed') && (
              <Button
                variant="emphasis"
                size="lg"
                disabled={isBusy || stream === null || phase === 'armed'}
                onClick={() => {
                  void armTest()
                }}
              >
                {phase === 'armed' ? 'Waiting for click…' : 'Run test'}
              </Button>
            )}
          </Flex>
        </Flex>
      </Stack>
    </>
  )
}
