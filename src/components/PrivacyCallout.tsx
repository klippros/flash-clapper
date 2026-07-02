import { Box, HStack, Text } from '@chakra-ui/react'
import { faShieldHalved } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'

export interface PrivacyCalloutProps {
  variant?: 'default' | 'compact'
}

export const PrivacyCallout = ({ variant = 'default' }: PrivacyCalloutProps) => (
  <Box
    borderWidth="1px"
    borderColor="whiteAlpha.200"
    borderRadius="lg"
    bg="whiteAlpha.50"
    px={variant === 'compact' ? 4 : 5}
    py={variant === 'compact' ? 3 : 4}
  >
    <HStack gap={3} align="flex-start">
      <Box color="whiteAlpha.800" pt="2px" flexShrink={0} aria-hidden>
        <FontAwesomeIcon icon={faShieldHalved} />
      </Box>
      <Text fontSize="sm" color="whiteAlpha.900" lineHeight="1.55">
        Your camera and microphone are sampled on your device and never leave your computer.
      </Text>
    </HStack>
  </Box>
)
