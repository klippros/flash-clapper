import { Box, Stack, Text } from '@chakra-ui/react'
import type { LatencyTestPhase } from '../types/latency'

export interface TestSessionOverlayProps {
  phase: Extract<LatencyTestPhase, 'armed' | 'detecting'>
}

export const TestSessionOverlay = ({ phase }: TestSessionOverlayProps) => {
  const isDetecting = phase === 'detecting'
  const textColor = isDetecting ? 'black' : 'white'

  return (
    <Box
      position="fixed"
      inset={0}
      zIndex={9999}
      bg={isDetecting ? 'white' : 'blackAlpha.800'}
      pointerEvents="auto"
      display="flex"
      alignItems="center"
      justifyContent="center"
    >
      <Stack gap={4} textAlign="center" px={6} aria-live="polite">
        {phase === 'armed' && (
          <Text
            color={textColor}
            fontSize={{ base: 'xl', md: '2xl' }}
            fontWeight={600}
            lineHeight="1.4"
          >
            Click your mouse anywhere on screen
          </Text>
        )}

        <Text
          color={textColor}
          fontSize={{ base: 'lg', md: 'xl' }}
          fontWeight={phase === 'armed' ? 400 : 600}
          lineHeight="1.5"
        >
          Press ESC to stop the test
        </Text>
      </Stack>
    </Box>
  )
}
