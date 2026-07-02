import { Text, Box } from '@chakra-ui/react'
import { ContentContainer } from '../components/ContentContainer'

export const TestPage = () => (
  <ContentContainer>
    <Box py={8}>
      <Text color="whiteAlpha.800" fontSize="lg" textAlign="center">
        Test coming soon
      </Text>
    </Box>
  </ContentContainer>
)
