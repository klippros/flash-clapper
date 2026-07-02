import { Button, Flex, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { useTestWorkspace } from '../../hooks/useTestWorkspace'
import type { useMediaDevices } from '../../hooks/useMediaDevices'
import { buildSyncRecommendations } from '../../lib/syncRecommendations'
import type { TestResult } from '../../types/latency'
import { TestSessionOverlay } from '../TestSessionOverlay'
import { SyncRecommendations } from '../TestResults/SyncRecommendations'
import { TestWorkspaceInfoBox } from './TestWorkspaceInfoBox'
import { TestWorkspacePanel } from './TestWorkspacePanel'

export interface TestWorkspaceProps {
  media: ReturnType<typeof useMediaDevices>
  micThreshold: number
  onMicThresholdChange: (threshold: number) => void
  testResults: TestResult[]
  onTestComplete: (videoLatencyMs: number, audioLatencyMs: number) => void
  onDeleteResult: (id: string) => void
  onBack: () => void
}

export const TestWorkspace = ({
  media,
  micThreshold,
  onMicThresholdChange,
  testResults,
  onTestComplete,
  onDeleteResult,
  onBack,
}: TestWorkspaceProps) => {
  const workspace = useTestWorkspace(media, micThreshold, onTestComplete)
  const [showSyncRecommendations, setShowSyncRecommendations] = useState(false)
  const syncRecommendations = buildSyncRecommendations({ results: testResults })
  const hasTestResults = testResults.length > 0
  const showStartTest =
    workspace.phase === 'idle' ||
    ((workspace.phase === 'complete' || workspace.phase === 'failed') && !hasTestResults)
  const showStartAnother =
    (workspace.phase === 'complete' || workspace.phase === 'failed') && hasTestResults

  return (
    <>
      {(workspace.phase === 'armed' || workspace.phase === 'detecting') && (
        <TestSessionOverlay phase={workspace.phase} />
      )}

      <Stack gap={5} maxW="720px" w="full" mx="auto">
        {workspace.isGranted ? (
          <>
            <TestWorkspaceInfoBox
              phase={workspace.phase}
              errorMessage={workspace.errorMessage}
              testResults={testResults}
            />

            <TestWorkspacePanel
              media={media}
              videoRef={workspace.videoRef}
              micThreshold={micThreshold}
              onMicThresholdChange={onMicThresholdChange}
              brightness={workspace.brightness}
              audio={workspace.audio}
              testResults={testResults}
              onDeleteResult={onDeleteResult}
            />
          </>
        ) : (
          <Text color="whiteAlpha.800" fontSize="sm" lineHeight="1.55">
            Camera and microphone access is required. Go back and allow access to continue.
          </Text>
        )}

        <Flex gap={3} w="full" justify="space-between" align="center">
          <Button variant="cancel" disabled={workspace.isBusy} onClick={onBack}>
            Back
          </Button>

          <Flex gap={3} align="center">
            {syncRecommendations !== null && (
              <Button
                variant="cancel"
                disabled={workspace.isBusy}
                onClick={() => {
                  setShowSyncRecommendations((visible) => !visible)
                }}
              >
                {showSyncRecommendations
                  ? 'Hide streaming sync settings'
                  : 'Show streaming sync settings'}
              </Button>
            )}

            {showStartTest && (
              <Button
                variant="emphasis"
                disabled={workspace.isBusy || !media.canContinue}
                onClick={() => {
                  if (workspace.phase === 'idle') {
                    void workspace.armTest()
                    return
                  }

                  workspace.handleStartAnotherTest()
                }}
              >
                Start Test
              </Button>
            )}

            {showStartAnother && (
              <Button
                variant="emphasis"
                disabled={workspace.isBusy}
                onClick={workspace.handleStartAnotherTest}
              >
                Start another test
              </Button>
            )}
          </Flex>
        </Flex>

        {showSyncRecommendations && syncRecommendations !== null && (
          <SyncRecommendations recommendations={syncRecommendations} />
        )}
      </Stack>
    </>
  )
}
