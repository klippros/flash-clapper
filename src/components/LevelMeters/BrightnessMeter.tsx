import { Box, Flex, Stack, Text } from '@chakra-ui/react'
import type { EnvironmentZone } from '../../lib/brightness'
import { LevelMeterBar } from './LevelMeterBar'

export interface BrightnessMeterProps {
  brightness: number
  recentPeak: number
  environmentZone: EnvironmentZone
}

const zoneLabels: Record<EnvironmentZone, string> = {
  perfect: 'Perfect — dark room',
  ok: 'OK — flash should still be visible',
  bad: 'Too bright — darken your room for best results',
}

const zones = [
  { id: 'perfect' as const, width: '15%', label: 'Perfect', color: 'green.400' },
  { id: 'ok' as const, width: '20%', label: 'OK', color: 'yellow.400' },
  { id: 'bad' as const, width: '65%', label: 'Bad', color: 'red.400' },
]

export const BrightnessMeter = ({
  brightness,
  recentPeak,
  environmentZone,
}: BrightnessMeterProps) => (
  <Stack gap={2}>
    <Text color="whiteAlpha.800" fontSize="sm" fontWeight={600}>
      Camera brightness
    </Text>
    <LevelMeterBar level={brightness} recentPeak={recentPeak} />
    <Box>
      <Flex h="0.5rem" borderRadius="full" overflow="hidden">
        {zones.map((zone) => (
          <Box key={zone.id} w={zone.width} h="full" bg={zone.color} opacity={0.85} />
        ))}
      </Flex>
      <Flex mt={1}>
        {zones.map((zone) => (
          <Box
            key={zone.id}
            w={zone.width}
            fontSize="xs"
            color={environmentZone === zone.id ? 'white' : 'whiteAlpha.600'}
            fontWeight={environmentZone === zone.id ? 600 : 400}
          >
            {zone.label}
          </Box>
        ))}
      </Flex>
    </Box>
    <Text
      fontSize="xs"
      color={environmentZone === 'bad' ? 'red.300' : 'whiteAlpha.700'}
      lineHeight="1.5"
    >
      {zoneLabels[environmentZone]}
    </Text>
  </Stack>
)
