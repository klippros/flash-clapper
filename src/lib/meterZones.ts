interface MeterZone {
  id: string
  width: string
  color: string
}

const zonesToGradient = (zones: MeterZone[]): string => {
  let start = 0
  const stops: string[] = []

  for (const zone of zones) {
    const end = start + Number.parseFloat(zone.width)
    const color = `var(--chakra-colors-${zone.color.replace('.', '-')})`
    stops.push(`${color} ${start}% ${end}%`)
    start = end
  }

  return `linear-gradient(to right, ${stops.join(', ')})`
}

const brightnessZones: MeterZone[] = [
  { id: 'perfect', width: '15%', color: 'green.400' },
  { id: 'ok', width: '20%', color: 'yellow.400' },
  { id: 'bad', width: '65%', color: 'red.400' },
]

export const brightnessZoneGradient = zonesToGradient(brightnessZones)
