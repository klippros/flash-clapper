import { Box, Button, Flex, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { CalibrationPanel } from '../components/CalibrationPanel'
import { ContentContainer } from '../components/ContentContainer'
import { DeviceSetup } from '../components/DeviceSetup'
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
              <Stack gap={6} maxW="720px" w="full" mx="auto" textAlign="center">
                <Text color="whiteAlpha.800" fontSize="lg">
                  Latency tests coming in the next step.
                </Text>
                <Button
                  variant="cancel"
                  onClick={() => {
                    setStep('calibration')
                  }}
                >
                  Back
                </Button>
              </Stack>
            )}
          </Box>
        </ContentContainer>
      </Box>
    </Flex>
  )
}
