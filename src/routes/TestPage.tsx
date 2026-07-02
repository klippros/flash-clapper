import { Box, Button, Flex, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { ContentContainer } from '../components/ContentContainer'
import { DeviceSetup } from '../components/DeviceSetup'
import { TestIntro } from '../components/TestIntro'
import { useMediaDevices } from '../hooks/useMediaDevices'

type TestPageStep = 'intro' | 'setup' | 'calibration'

export const TestPage = () => {
  const [step, setStep] = useState<TestPageStep>('intro')
  const media = useMediaDevices({ active: step === 'setup' || step === 'calibration' })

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
              <Stack gap={6} maxW="720px" w="full" mx="auto" textAlign="center">
                <Text color="whiteAlpha.800" fontSize="lg">
                  Level meters and calibration coming in the next step.
                </Text>
                <Button
                  variant="cancel"
                  onClick={() => {
                    setStep('setup')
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
