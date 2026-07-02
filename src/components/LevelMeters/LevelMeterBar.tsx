import { Box, Flex, Text } from '@chakra-ui/react'

export interface LevelMeterBarProps {
  level: number
  recentPeak: number
  threshold?: number
  showReadout?: boolean
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, value))

export const LevelMeterBar = ({
  level,
  recentPeak,
  threshold,
  showReadout = true,
}: LevelMeterBarProps) => {
  const levelPercent = clampPercent(level)
  const peakPercent = clampPercent(recentPeak)
  const thresholdPercent = threshold === undefined ? undefined : clampPercent(threshold)

  return (
    <Box w="full">
      <Box position="relative" h="1.5rem" borderRadius="full" overflow="hidden" bg="whiteAlpha.100">
        <Box
          position="absolute"
          top={0}
          left={0}
          h="full"
          w={`${levelPercent}%`}
          bg="whiteAlpha.800"
          borderRadius="full"
          transition="width 0.05s linear"
        />
        <Box
          position="absolute"
          top={0}
          left={`${peakPercent}%`}
          w="2px"
          h="full"
          bg="white"
          transform="translateX(-50%)"
          boxShadow="0 0 6px rgba(255,255,255,0.8)"
          zIndex={2}
        />
        {thresholdPercent !== undefined && (
          <Box
            position="absolute"
            top={0}
            left={`${thresholdPercent}%`}
            w="2px"
            h="full"
            bg="yellow.300"
            transform="translateX(-50%)"
            zIndex={3}
          />
        )}
      </Box>
      {showReadout && (
        <Flex justify="space-between" mt={1}>
          <Text fontSize="xs" color="whiteAlpha.600">
            {Math.round(levelPercent)}
          </Text>
          <Text fontSize="xs" color="whiteAlpha.600">
            peak {Math.round(peakPercent)}
          </Text>
        </Flex>
      )}
    </Box>
  )
}
