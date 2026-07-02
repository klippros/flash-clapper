import { Flex, Stack, Text } from '@chakra-ui/react'
import type { ChangeEvent } from 'react'

export interface MicThresholdControlProps {
  threshold: number
  onThresholdChange: (threshold: number) => void
}

const sliderStyle = {
  width: '100%',
  accentColor: '#fbbf24',
  cursor: 'pointer',
} as const

export const MicThresholdControl = ({ threshold, onThresholdChange }: MicThresholdControlProps) => (
  <Stack gap={2}>
    <FlexRow threshold={threshold} />
    <input
      type="range"
      min={0}
      max={100}
      value={threshold}
      onChange={(event: ChangeEvent<HTMLInputElement>) => {
        onThresholdChange(Number(event.target.value))
      }}
      style={sliderStyle}
      aria-label="Microphone click threshold"
    />
    <Text color="whiteAlpha.700" fontSize="xs" lineHeight="1.55">
      Click your mouse near the mic and set the threshold just below your click peaks. Use the peak
      hold line as a guide.
    </Text>
  </Stack>
)

const FlexRow = ({ threshold }: { threshold: number }) => (
  <Flex justify="space-between" align="center">
    <Text color="whiteAlpha.800" fontSize="sm" fontWeight={600}>
      Click threshold
    </Text>
    <Text color="whiteAlpha.600" fontSize="xs">
      {threshold}
    </Text>
  </Flex>
)
