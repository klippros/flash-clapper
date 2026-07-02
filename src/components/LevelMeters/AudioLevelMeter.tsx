import { Stack, Text } from '@chakra-ui/react'
import { LevelMeterBar } from './LevelMeterBar'

export interface AudioLevelMeterProps {
  level: number
  recentPeak: number
  threshold: number
}

export const AudioLevelMeter = ({ level, recentPeak, threshold }: AudioLevelMeterProps) => (
  <Stack gap={2}>
    <Text color="whiteAlpha.800" fontSize="sm" fontWeight={600}>
      Microphone level
    </Text>
    <LevelMeterBar level={level} recentPeak={recentPeak} threshold={threshold} />
  </Stack>
)
