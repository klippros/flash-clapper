import { Box } from '@chakra-ui/react'

export interface LevelMeterBarProps {
  level: number
  recentPeak: number
  threshold?: number
  /** Full-width gradient revealed up to the current level (brightness meter). */
  zoneGradient?: string
}

const clampPercent = (value: number) => Math.min(100, Math.max(0, value))

const markerPosition = (percent: number) => {
  if (percent >= 100) {
    return { right: '0', left: undefined, transform: undefined }
  }

  if (percent <= 0) {
    return { left: '0', right: undefined, transform: undefined }
  }

  return { left: `${percent}%`, right: undefined, transform: 'translateX(-50%)' }
}

const MeterMarker = ({
  percent,
  color,
  zIndex,
}: {
  percent: number
  color: string
  zIndex: number
}) => {
  const position = markerPosition(percent)

  return (
    <Box
      position="absolute"
      top={0}
      left={position.left}
      right={position.right}
      w="2px"
      h="full"
      bg={color}
      transform={position.transform}
      boxShadow={color === 'white' ? '0 0 6px rgba(255,255,255,0.8)' : undefined}
      zIndex={zIndex}
      pointerEvents="none"
    />
  )
}

export const LevelMeterBar = ({
  level,
  recentPeak,
  threshold,
  zoneGradient,
}: LevelMeterBarProps) => {
  const levelPercent = clampPercent(level)
  const peakPercent = clampPercent(recentPeak)
  const thresholdPercent = threshold === undefined ? undefined : clampPercent(threshold)
  const hasZoneGradient = zoneGradient !== undefined

  return (
    <Box position="relative" h="1.25rem" w="full">
      <Box position="relative" h="full" borderRadius="full" overflow="hidden">
        <Box h="full" bg="whiteAlpha.100" />
        {hasZoneGradient ? (
          <Box
            position="absolute"
            inset={0}
            zIndex={1}
            style={{
              background: zoneGradient,
              clipPath: `inset(0 ${100 - levelPercent}% 0 0 round 9999px)`,
            }}
          />
        ) : (
          <Box
            position="absolute"
            top={0}
            left={0}
            h="full"
            w={`${levelPercent}%`}
            bg="whiteAlpha.800"
            borderRadius="full"
            zIndex={1}
          />
        )}
      </Box>
      <MeterMarker percent={peakPercent} color="white" zIndex={2} />
      {thresholdPercent !== undefined && (
        <MeterMarker percent={thresholdPercent} color="yellow.300" zIndex={3} />
      )}
    </Box>
  )
}
