export const now = () => performance.now()

export const elapsedMs = (startTime: number) => now() - startTime
