import { Box, Flex } from '@chakra-ui/react'
import { useState } from 'react'
import { CalibrationPanel } from '../components/CalibrationPanel'
import { ContentContainer } from '../components/ContentContainer'
import { DeviceSetup } from '../components/DeviceSetup'
import { LatencyTestPanel } from '../components/LatencyTestPanel'
import { TestIntro } from '../components/TestIntro'
import { useMediaDevices } from '../hooks/useMediaDevices'

type TestPageStep = 'intro' | 'setup' | 'calibration' | 'testing'

const DEFAULT_MIC_THRESHOLD = 30

export const TestPage = () => {
  const [step, setStep] = useState<TestPageStep>('intro')
  const [micThreshold, setMicThreshold] = useState(DEFAULT_MIC_THRESHOLD)
  const mediaActive = step === 'setup' || step === 'calibration' || step === 'testing'
  const media = useMediaDevices({ active: mediaActive })

  return (
    <Flex minH="100%" w="full" flexDirection="column">
      <Box my="auto" w="full">
        <ContentContainer>
          <Box py={{ base: 6, md: 10 }}>
            {step === 'intro' && (
              <TestIntro
                onStartSetup={() => {
                  setStep('setup')
                }}
              />
            )}
            {step === 'setup' && (
              <DeviceSetup
                media={media}
                onBack={() => {
                  setStep('intro')
                }}
                onContinue={() => {
                  setStep('calibration')
                }}
              />
            )}
            {step === 'calibration' && (
              <CalibrationPanel
                media={media}
                micThreshold={micThreshold}
                onMicThresholdChange={setMicThreshold}
                onBack={() => {
                  setStep('setup')
                }}
                onContinue={() => {
                  setStep('testing')
                }}
              />
            )}
            {step === 'testing' && (
              <LatencyTestPanel
                media={media}
                micThreshold={micThreshold}
                onBack={() => {
                  setStep('calibration')
                }}
              />
            )}
          </Box>
        </ContentContainer>
      </Box>
    </Flex>
  )
}
