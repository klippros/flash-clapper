import { Box, Flex, Stack, Text } from '@chakra-ui/react'
import { median } from '../../lib/stats'
import type { TestResult } from '../../types/latency'
import { TestResultRow } from './TestResultRow'

export interface TestResultsProps {
  results: TestResult[]
  onDeleteResult: (id: string) => void
}

const formatLatency = (value: number) => `${Math.round(value)} ms`

export const TestResults = ({ results, onDeleteResult }: TestResultsProps) => {
  if (results.length === 0) {
    return null
  }

  const videoValues = results.map((result) => result.videoLatencyMs)
  const audioValues = results.map((result) => result.audioLatencyMs)
  const medianVideo = median(videoValues)
  const medianAudio = median(audioValues)

  return (
    <Stack gap={2}>
      <Box borderRadius="lg" borderWidth="1px" borderColor="whiteAlpha.200" overflow="hidden">
        <Flex
          align="center"
          gap={3}
          px={4}
          py={2.5}
          bg="whiteAlpha.100"
          borderBottomWidth="1px"
          borderColor="whiteAlpha.200"
        >
          <Text color="white" fontSize="sm" fontWeight={700} minW="4.5rem">
            Median
          </Text>
          <Text color="white" fontSize="sm" flex="1">
            Video {formatLatency(medianVideo)}
          </Text>
          <Text color="white" fontSize="sm" flex="1">
            Audio {formatLatency(medianAudio)}
          </Text>
        </Flex>

        {results.map((result) => (
          <TestResultRow key={result.id} result={result} onDelete={onDeleteResult} />
        ))}
      </Box>

      <Text color="whiteAlpha.600" fontSize="xs" lineHeight="1.5">
        Run five or more tests for a reliable median.
      </Text>
    </Stack>
  )
}
