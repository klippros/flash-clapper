import { Stack } from '@chakra-ui/react'
import { LevelMeterBar } from './LevelMeterBar'
import { MeterLabelRow } from './MeterLabelRow'

export interface AudioLevelMeterProps {
  level: number
  recentPeak: number
  threshold: number
}

export const AudioLevelMeter = ({ level, recentPeak, threshold }: AudioLevelMeterProps) => (
  <Stack gap={1}>
    <MeterLabelRow label="Microphone level" value={level} />
    <LevelMeterBar level={level} recentPeak={recentPeak} threshold={threshold} />
  </Stack>
)
