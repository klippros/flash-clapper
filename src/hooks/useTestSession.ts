import { useCallback, useState } from 'react'
import { appendTestResult, getNextTestIndex, removeTestResult } from '../lib/testResults'
import { createTestResult } from '../types/latency'
import type { TestResult } from '../types/latency'

export const useTestSession = () => {
  const [testResults, setTestResults] = useState<TestResult[]>([])

  const handleTestComplete = useCallback((videoLatencyMs: number, audioLatencyMs: number) => {
    setTestResults((currentResults) =>
      appendTestResult(
        currentResults,
        createTestResult(getNextTestIndex(currentResults), videoLatencyMs, audioLatencyMs),
      ),
    )
  }, [])

  const handleDeleteResult = useCallback((id: string) => {
    setTestResults((currentResults) => removeTestResult(currentResults, id))
  }, [])

  return {
    testResults,
    handleTestComplete,
    handleDeleteResult,
  }
}
