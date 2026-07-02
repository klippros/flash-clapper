import type { LatencyTestPhase, TestResult } from '../types/latency'

export const RECOMMENDED_TEST_COUNT = 5

export type TestWorkspaceInfoTone = 'default' | 'emphasis' | 'warning' | 'success'

export interface TestWorkspaceInfoLine {
  text: string
  tone: TestWorkspaceInfoTone
}

export interface TestWorkspaceInfo {
  lines: TestWorkspaceInfoLine[]
  liveAnnouncement: string
}

export interface TestWorkspaceInfoInput {
  phase: LatencyTestPhase
  errorMessage: string | null
  testResults: TestResult[]
}

const formatLatency = (value: number | null) => (value === null ? '—' : `${Math.round(value)} ms`)

const countOutliers = (results: TestResult[]) =>
  results.filter((result) => result.flags.videoOutlier || result.flags.audioOutlier).length

export const getTestWorkspaceInfo = ({
  phase,
  errorMessage,
  testResults,
}: TestWorkspaceInfoInput): TestWorkspaceInfo => {
  const testCount = testResults.length
  const testsRemaining = Math.max(0, RECOMMENDED_TEST_COUNT - testCount)
  const outlierCount = countOutliers(testResults)
  const lines: TestWorkspaceInfoLine[] = []

  if (phase === 'detecting') {
    lines.push({ text: 'Detecting spikes…', tone: 'emphasis' })
  }

  if (phase === 'complete' && testCount > 0) {
    const lastResult = testResults[testCount - 1]

    lines.push({
      text: `Last test — video ${formatLatency(lastResult.videoLatencyMs)}, audio ${formatLatency(lastResult.audioLatencyMs)}`,
      tone: 'success',
    })
  }

  if (phase === 'failed') {
    lines.push({
      text: errorMessage ?? 'Test incomplete.',
      tone: 'warning',
    })
  }

  const isFreshSession = testCount === 0

  if (isFreshSession && (phase === 'idle' || phase === 'complete' || phase === 'failed')) {
    lines.push({
      text: 'Adjust your microphone click threshold, then press "Start test".',
      tone: 'default',
    })
  } else if (phase === 'idle') {
    lines.push({
      text: 'Click "Start test" to run another measurement.',
      tone: 'default',
    })
  } else if (phase === 'complete' || phase === 'failed') {
    lines.push({
      text: 'Click "Start another test" to keep measuring.',
      tone: 'default',
    })
  }

  if (testCount > 0 && testsRemaining > 0) {
    lines.push({
      text: 'Run more tests for a reliable median.',
      tone: 'default',
    })
  } else if (testCount >= RECOMMENDED_TEST_COUNT) {
    lines.push({
      text: 'Your median should be reliable — open streaming sync settings when ready.',
      tone: 'default',
    })
  }

  if (outlierCount > 0) {
    lines.push({
      text: 'Some tests were flagged as outliers. Consider removing them before syncing.',
      tone: 'warning',
    })
  }

  return {
    lines,
    liveAnnouncement: lines.map((line) => line.text).join(' '),
  }
}
