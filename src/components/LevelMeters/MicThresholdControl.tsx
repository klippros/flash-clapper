import { Stack } from '@chakra-ui/react'
import type { ChangeEvent } from 'react'
import { MeterLabelRow } from './MeterLabelRow'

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
    <MeterLabelRow label="Click threshold" value={threshold} />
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
  </Stack>
)
