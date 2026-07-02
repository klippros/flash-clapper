import { Box, Heading, List, Stack, Text } from '@chakra-ui/react'
import type { SyncRecommendations as SyncRecommendationsData } from '../../lib/syncRecommendations'

export interface SyncRecommendationsProps {
  recommendations: SyncRecommendationsData
}

const formatOffset = (value: number) => `${value >= 0 ? '+' : ''}${value} ms`

export const SyncRecommendations = ({ recommendations }: SyncRecommendationsProps) => {
  const {
    videoOffsetMs,
    audioOffsetMs,
    relativeAudioMs,
    confidenceNote,
    medianVideoMs,
    medianAudioMs,
  } = recommendations

  return (
    <Stack gap={4}>
      <Stack gap={1}>
        <Heading as="h2" size="md" color="white" fontFamily="Archivo Black, sans-serif">
          Streaming sync
        </Heading>
        <Text color="whiteAlpha.700" fontSize="sm" lineHeight="1.55">
          Your screen flash is the timing reference. Apply these offsets so your webcam and
          microphone line up with what viewers see on stream.
        </Text>
      </Stack>

      <Box
        borderRadius="lg"
        borderWidth="1px"
        borderColor="whiteAlpha.200"
        bg="whiteAlpha.50"
        px={4}
        py={4}
      >
        <Stack gap={2}>
          <Text color="white" fontSize="sm" fontWeight={600}>
            Recommended offsets
          </Text>
          <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.55">
            Webcam delay: {formatOffset(videoOffsetMs)} (median {Math.round(medianVideoMs)} ms)
          </Text>
          <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.55">
            Microphone delay: {formatOffset(audioOffsetMs)} (median {Math.round(medianAudioMs)} ms)
          </Text>
          <Text color="whiteAlpha.700" fontSize="xs" lineHeight="1.5">
            If video is already synced, shift audio by another {formatOffset(relativeAudioMs)}.
          </Text>
        </Stack>
      </Box>

      <Stack gap={2}>
        <Text color="white" fontSize="sm" fontWeight={600}>
          OBS Studio
        </Text>
        <List.Root gap={2} pl={4} fontSize="sm" color="whiteAlpha.900" lineHeight="1.55">
          <List.Item>
            Right-click your webcam source → Properties → set <strong>Render Delay</strong> to{' '}
            {videoOffsetMs} ms.
          </List.Item>
          <List.Item>
            Right-click your microphone source → Advanced Audio Properties → set{' '}
            <strong>Sync Offset</strong> to {audioOffsetMs} ms.
          </List.Item>
          <List.Item>
            Keep your display or game capture as the reference - do not delay it.
          </List.Item>
        </List.Root>
      </Stack>

      <Stack gap={2}>
        <Text color="white" fontSize="sm" fontWeight={600}>
          Other streaming apps
        </Text>
        <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.55">
          Look for webcam or video input delay and microphone sync offset settings. Apply{' '}
          {formatOffset(videoOffsetMs)} to the camera input and {formatOffset(audioOffsetMs)} to the
          microphone input.
        </Text>
      </Stack>

      {confidenceNote !== null && (
        <Text color="yellow.300" fontSize="sm" lineHeight="1.55">
          {confidenceNote}
        </Text>
      )}
    </Stack>
  )
}
