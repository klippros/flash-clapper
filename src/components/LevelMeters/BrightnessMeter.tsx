import { Stack, Text } from '@chakra-ui/react'
import type { EnvironmentZone } from '../../lib/brightness'
import { brightnessZoneGradient } from '../../lib/meterZones'
import { LevelMeterBar } from './LevelMeterBar'
import { MeterLabelRow } from './MeterLabelRow'

export interface BrightnessMeterProps {
  brightness: number
  recentPeak: number
  environmentZone: EnvironmentZone
}

const zoneHints: Record<EnvironmentZone, string> = {
  perfect: 'Perfect — dark room',
  ok: 'OK — flash should still be visible',
  bad: 'Too bright — darken your room for best results',
}

const zoneHintColors: Record<EnvironmentZone, string> = {
  perfect: 'green.300',
  ok: 'whiteAlpha.700',
  bad: 'red.300',
}

export const BrightnessMeter = ({
  brightness,
  recentPeak,
  environmentZone,
}: BrightnessMeterProps) => (
  <Stack gap={1}>
    <MeterLabelRow label="Camera brightness" value={brightness} />
    <LevelMeterBar
      level={brightness}
      recentPeak={recentPeak}
      zoneGradient={brightnessZoneGradient}
    />
    <Text fontSize="xs" color={zoneHintColors[environmentZone]} lineHeight="1.4" minH="1.05rem">
      {zoneHints[environmentZone]}
    </Text>
  </Stack>
)
