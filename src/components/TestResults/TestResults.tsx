import { Box, Flex, Text } from '@chakra-ui/react'
import { median } from '../../lib/stats'
import type { TestResult } from '../../types/latency'
import { TestResultRow } from './TestResultRow'
import { testResultsColumnLayout } from './testResultsColumnLayout'

export interface TestResultsProps {
  results: TestResult[]
  onDeleteResult: (id: string) => void
}

const formatLatency = (value: number) => `${Math.round(value)} ms`

export const TestResults = ({ results, onDeleteResult }: TestResultsProps) => {
  if (results.length === 0) {
    return null
  }

  const medianVideo = median(results.map((result) => result.videoLatencyMs))
  const medianAudio = median(results.map((result) => result.audioLatencyMs))

  return (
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
        <Box minW={testResultsColumnLayout.index} />
        <Text
          color="whiteAlpha.700"
          fontSize="xs"
          fontWeight={600}
          flex={testResultsColumnLayout.value}
        >
          Video
        </Text>
        <Text
          color="whiteAlpha.700"
          fontSize="xs"
          fontWeight={600}
          flex={testResultsColumnLayout.value}
        >
          Audio
        </Text>
        <Box minW={testResultsColumnLayout.action} />
      </Flex>

      {results.map((result) => (
        <TestResultRow key={result.id} result={result} onDelete={onDeleteResult} />
      ))}

      <Flex
        align="center"
        gap={3}
        px={4}
        py={2.5}
        bg="whiteAlpha.100"
        borderTopWidth="1px"
        borderColor="whiteAlpha.200"
      >
        <Text color="white" fontSize="sm" fontWeight={700} minW={testResultsColumnLayout.index}>
          Median
        </Text>
        <Text color="white" fontSize="sm" fontWeight={600} flex={testResultsColumnLayout.value}>
          {formatLatency(medianVideo)}
        </Text>
        <Text color="white" fontSize="sm" fontWeight={600} flex={testResultsColumnLayout.value}>
          {formatLatency(medianAudio)}
        </Text>
        <Box minW={testResultsColumnLayout.action} />
      </Flex>
    </Box>
  )
}
