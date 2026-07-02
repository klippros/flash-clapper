import { Box, Button, Flex, Stack, Text } from '@chakra-ui/react'
import { useState } from 'react'
import { ContentContainer } from '../components/ContentContainer'
import { TestIntro } from '../components/TestIntro'

type TestPageStep = 'intro' | 'setup'

export const TestPage = () => {
  const [step, setStep] = useState<TestPageStep>('intro')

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
              <Stack gap={6} maxW="720px" w="full" mx="auto" textAlign="center">
                <Text color="whiteAlpha.800" fontSize="lg">
                  Device setup coming in the next step.
                </Text>
                <Button
                  variant="cancel"
                  onClick={() => {
                    setStep('intro')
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
