import { Button, Flex, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { useTestWorkspace } from '../../hooks/useTestWorkspace'
import type { useMediaDevices } from '../../hooks/useMediaDevices'
import { buildSyncRecommendations } from '../../lib/syncRecommendations'
import type { TestResult } from '../../types/latency'
import { FlashOverlay } from '../FlashOverlay'
import { SyncRecommendations } from '../TestResults/SyncRecommendations'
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

  return (
    <>
      <FlashOverlay visible={workspace.flashVisible} />

      <Stack gap={5} maxW="720px" w="full" mx="auto">
        {workspace.isGranted ? (
          <TestWorkspacePanel
            media={media}
            videoRef={workspace.videoRef}
            micThreshold={micThreshold}
            onMicThresholdChange={onMicThresholdChange}
            brightness={workspace.brightness}
            audio={workspace.audio}
            phase={workspace.phase}
            result={workspace.result}
            errorMessage={workspace.errorMessage}
            isBusy={workspace.isBusy}
            testResults={testResults}
            onDeleteResult={onDeleteResult}
            onArmTest={() => {
              void workspace.armTest()
            }}
            onStartAnotherTest={workspace.handleStartAnotherTest}
          />
        ) : (
          <Text color="whiteAlpha.800" fontSize="sm" lineHeight="1.55">
            Camera and microphone access is required. Go back and allow access to continue.
          </Text>
        )}

        <Flex gap={3} w="full" justify="space-between" align="center">
          <Button variant="cancel" disabled={workspace.isBusy} onClick={onBack}>
            Back
          </Button>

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
        </Flex>

        {showSyncRecommendations && syncRecommendations !== null && (
          <SyncRecommendations recommendations={syncRecommendations} />
        )}
      </Stack>
    </>
  )
}
