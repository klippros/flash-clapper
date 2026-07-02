import { Box, Flex } from '@chakra-ui/react'
import { useCallback, useState } from 'react'
import { ContentContainer } from '../components/ContentContainer'
import { TestIntro } from '../components/TestIntro'
import { TestWorkspace } from '../components/TestWorkspace/TestWorkspace'
import { useMediaDevices } from '../hooks/useMediaDevices'
import { useTestSession } from '../hooks/useTestSession'

type TestPageStep = 'intro' | 'workspace'

const DEFAULT_MIC_THRESHOLD = 30

export const TestPage = () => {
  const [step, setStep] = useState<TestPageStep>('intro')
  const [micThreshold, setMicThreshold] = useState(DEFAULT_MIC_THRESHOLD)
  const { testResults, handleTestComplete, handleDeleteResult } = useTestSession()
  const media = useMediaDevices({ active: step === 'intro' || step === 'workspace' })
  const handleContinue = useCallback(() => {
    setStep('workspace')
  }, [])

  return (
    <Flex minH="100%" w="full" flexDirection="column">
      <Box my="auto" w="full">
        <ContentContainer>
          <Box py={{ base: 6, md: 10 }}>
            {step === 'intro' && <TestIntro media={media} onContinue={handleContinue} />}
            {step === 'workspace' && (
              <TestWorkspace
                media={media}
                micThreshold={micThreshold}
                onMicThresholdChange={setMicThreshold}
                testResults={testResults}
                onTestComplete={handleTestComplete}
                onDeleteResult={handleDeleteResult}
                onBack={() => {
                  setStep('intro')
                }}
              />
            )}
          </Box>
        </ContentContainer>
      </Box>
    </Flex>
  )
}
