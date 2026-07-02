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

const getQuartiles = (values: number[]) => {
  const sorted = [...values].sort((left, right) => left - right)
  const middle = Math.floor(sorted.length / 2)
  const lowerHalf = sorted.slice(0, middle)
  const upperHalf = sorted.length % 2 === 0 ? sorted.slice(middle) : sorted.slice(middle + 1)

  const q1 = median(lowerHalf)
  const q3 = median(upperHalf)
  const iqr = q3 - q1

  return { q1, q3, iqr }
}

export const isOutlier = (value: number, values: number[]): boolean => {
  if (values.length < 4) {
    return false
  }

  const { q1, q3, iqr } = getQuartiles(values)
  const lowerFence = q1 - 1.5 * iqr
  const upperFence = q3 + 1.5 * iqr

  return value < lowerFence || value > upperFence
}
