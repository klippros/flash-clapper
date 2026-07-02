export const SAMPLE_WIDTH = 64
export const SAMPLE_HEIGHT = 36
export const BASELINE_FRAME_COUNT = 30
export const BRIGHTNESS_SPIKE_DELTA = 10

export const computeFrameLuminance = (imageData: ImageData): number => {
  const { data, width, height } = imageData
  const pixelCount = width * height

  if (pixelCount === 0) {
    return 0
  }

  let sum = 0

  for (let index = 0; index < data.length; index += 4) {
    const red = data[index] / 255
    const green = data[index + 1] / 255
    const blue = data[index + 2] / 255
    sum += 0.2126 * red + 0.7152 * green + 0.0722 * blue
  }

  return (sum / pixelCount) * 100
}

export type EnvironmentZone = 'perfect' | 'ok' | 'bad'

export const getEnvironmentZone = (baseline: number): EnvironmentZone => {
  if (baseline < 15) {
    return 'perfect'
  }

  if (baseline <= 35) {
    return 'ok'
  }

  return 'bad'
}

export const median = (values: number[]): number => {
  if (values.length === 0) {
    return 0
  }

  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)

  if (sorted.length % 2 === 0) {
    return (sorted[middle - 1] + sorted[middle]) / 2
  }

  return sorted[middle]
}

export const sampleVideoBrightness = (
  video: HTMLVideoElement,
  context: CanvasRenderingContext2D,
): number | null => {
  if (video.readyState < HTMLMediaElement.HAVE_CURRENT_DATA) {
    return null
  }

  context.drawImage(video, 0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT)
  const imageData = context.getImageData(0, 0, SAMPLE_WIDTH, SAMPLE_HEIGHT)
  return computeFrameLuminance(imageData)
}
