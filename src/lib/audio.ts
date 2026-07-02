export const getPeakAudioLevel = (analyser: AnalyserNode): number => {
  const dataArray = new Uint8Array(analyser.fftSize)
  analyser.getByteTimeDomainData(dataArray)

  let peak = 0

  for (const sample of dataArray) {
    const amplitude = Math.abs(sample - 128) / 128
    if (amplitude > peak) {
      peak = amplitude
    }
  }

  return peak * 100
}
