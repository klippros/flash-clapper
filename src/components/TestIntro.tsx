import { Box, Button, Flex, Heading, HStack, SimpleGrid, Stack, Text } from '@chakra-ui/react'
import { faComputerMouse, faMicrophone } from '@fortawesome/free-solid-svg-icons'
import { faLightbulb } from '@fortawesome/free-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import type { ReactNode } from 'react'
import { useEffect } from 'react'
import type { useMediaDevices } from '../hooks/useMediaDevices'
import { PrivacyCallout } from './PrivacyCallout'

export interface TestIntroProps {
  media: ReturnType<typeof useMediaDevices>
  onContinue: () => void
}

interface IntroTip {
  title: string
  description: string
  icon: ReactNode
}

const IntroTipIcon = ({ children }: { children: ReactNode }) => (
  <Flex h="3.5rem" align="center" justify="center" color="white" fontSize="2.5rem" aria-hidden>
    {children}
  </Flex>
)

const introTips: IntroTip[] = [
  {
    title: 'Dark environment',
    description:
      'Be in a dark room so the white screen flash clearly illuminates your camera feed.',
    icon: (
      <IntroTipIcon>
        <FontAwesomeIcon icon={faLightbulb} />
      </IntroTipIcon>
    ),
  },
  {
    title: 'Click near the mic',
    description: 'Click your mouse close to the microphone so the click is picked up clearly.',
    icon: (
      <IntroTipIcon>
        <HStack gap={1} align="flex-end">
          <Box fontSize="2rem" transform="translateX(4px)">
            <FontAwesomeIcon icon={faComputerMouse} />
          </Box>
          <Box fontSize="2.5rem">
            <FontAwesomeIcon icon={faMicrophone} />
          </Box>
        </HStack>
      </IntroTipIcon>
    ),
  },
]

export const TestIntro = ({ media, onContinue }: TestIntroProps) => {
  const { permissionState, error, hasRequiredDevices, requestAccess, refreshDevices } = media

  useEffect(() => {
    if (permissionState === 'granted' && hasRequiredDevices) {
      onContinue()
    }
  }, [hasRequiredDevices, onContinue, permissionState])

  return (
    <Stack gap={8} maxW="720px" w="full" mx="auto">
      <Stack gap={4} textAlign="center">
        <Heading
          as="h1"
          color="white"
          fontFamily="Archivo Black, sans-serif"
          fontSize={{ base: '2.75rem', sm: '3.5rem', md: '4.5rem' }}
          lineHeight="1.05"
          letterSpacing="-0.02em"
        >
          One click latency testing
        </Heading>
        <Text color="whiteAlpha.800" fontSize="md" lineHeight="1.65" textAlign="left">
          Flash Clapper measures how long your webcam and microphone take to react to a click of
          your mouse, which flashes the screen white. For the best results, make sure you follow the
          steps below.
        </Text>
      </Stack>

      <SimpleGrid columns={{ base: 1, sm: 2 }} gap={6}>
        {introTips.map((tip) => (
          <Stack
            key={tip.title}
            gap={3}
            align="center"
            textAlign="center"
            borderWidth="1px"
            borderColor="whiteAlpha.200"
            borderRadius="lg"
            bg="whiteAlpha.50"
            px={4}
            py={5}
          >
            {tip.icon}
            <Heading as="h2" size="sm" color="white">
              {tip.title}
            </Heading>
            <Text color="whiteAlpha.800" fontSize="sm" lineHeight="1.55" textAlign="left">
              {tip.description}
            </Text>
          </Stack>
        ))}
      </SimpleGrid>

      <PrivacyCallout variant="compact" />

      {permissionState === 'idle' && (
        <Flex justify="center">
          <Button variant="emphasis" size="lg" onClick={() => void requestAccess()}>
            Allow access to camera and microphone
          </Button>
        </Flex>
      )}

      {permissionState === 'requesting' && (
        <Text color="whiteAlpha.700" fontSize="sm" textAlign="center">
          Waiting for permission…
        </Text>
      )}

      {permissionState === 'denied' && (
        <Stack gap={3}>
          <Box
            borderWidth="1px"
            borderColor="red.400"
            borderRadius="lg"
            bg="whiteAlpha.50"
            px={4}
            py={3}
          >
            <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.55">
              {error}
            </Text>
          </Box>
          <Flex justify="center">
            <Button variant="emphasis" onClick={() => void requestAccess()}>
              Try again
            </Button>
          </Flex>
        </Stack>
      )}

      {permissionState === 'granted' && !hasRequiredDevices && (
        <Stack gap={3}>
          <Box
            borderWidth="1px"
            borderColor="red.400"
            borderRadius="lg"
            bg="whiteAlpha.50"
            px={4}
            py={3}
          >
            <Text color="whiteAlpha.900" fontSize="sm" lineHeight="1.55">
              {error ?? 'No camera or microphone was found. Connect a device and try again.'}
            </Text>
          </Box>
          <Flex justify="center">
            <Button variant="emphasis" onClick={() => void refreshDevices()}>
              Check again
            </Button>
          </Flex>
        </Stack>
      )}
    </Stack>
  )
}
