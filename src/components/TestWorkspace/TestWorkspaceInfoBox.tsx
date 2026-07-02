import { Box, Stack, Text } from '@chakra-ui/react'
import { getTestWorkspaceInfo, type TestWorkspaceInfoTone } from '../../lib/testWorkspaceInfo'
import type { LatencyTestPhase, TestResult } from '../../types/latency'

export interface TestWorkspaceInfoBoxProps {
  phase: LatencyTestPhase
  errorMessage: string | null
  testResults: TestResult[]
}

const toneColor: Record<TestWorkspaceInfoTone, string> = {
  default: 'whiteAlpha.800',
  emphasis: 'white',
  warning: 'yellow.300',
  success: 'green.300',
}

export const TestWorkspaceInfoBox = ({
  phase,
  errorMessage,
  testResults,
}: TestWorkspaceInfoBoxProps) => {
  const { lines, liveAnnouncement } = getTestWorkspaceInfo({
    phase,
    errorMessage,
    testResults,
  })

  if (lines.length === 0) {
    return null
  }

  return (
    <Box
      borderRadius="lg"
      borderWidth="1px"
      borderColor="whiteAlpha.200"
      bg="whiteAlpha.50"
      px={4}
      py={4}
      aria-live="polite"
      aria-atomic="true"
    >
      <Text srOnly>{liveAnnouncement}</Text>

      <Stack gap={2}>
        {lines.map((line, index) => (
          <Text
            key={`${line.tone}-${index}`}
            color={toneColor[line.tone]}
            fontSize="sm"
            fontWeight={line.tone === 'emphasis' ? 600 : 400}
            lineHeight="1.55"
          >
            {line.text}
          </Text>
        ))}
      </Stack>
    </Box>
  )
}
