import { Box, Flex, HStack, Link, Text } from '@chakra-ui/react'
import flashClapperLogo from './assets/flash-clapper-logo.svg'
import klipprosLogo from './assets/klippros-logo.svg'
import { ContentContainer } from './components/ContentContainer'
import { Footer } from './components/Footer'
import { footerHeight, toolbarControlSize } from './layout'

export const App = () => (
  <Box display="flex" flexDirection="column" h="100dvh" overflow="hidden" position="relative">
    <Box as="header" flexShrink={0} position="relative" zIndex={1}>
      <ContentContainer>
        <Box py={4}>
          <HStack gap={5} align="center" minH={toolbarControlSize}>
            <Link
              href="https://klippros.com"
              target="_blank"
              rel="noopener noreferrer"
              display="flex"
              alignItems="center"
              flexShrink={0}
              h={toolbarControlSize}
              transition="transform 0.15s ease"
              _hover={{ transform: 'scale(1.08)' }}
              aria-label="Klippros"
            >
              <img
                src={klipprosLogo}
                alt=""
                style={{ height: toolbarControlSize, width: 'auto', display: 'block' }}
              />
            </Link>
            <img
              src={flashClapperLogo}
              alt="Flash Clapper"
              style={{ height: toolbarControlSize, width: 'auto', display: 'block' }}
            />
          </HStack>
        </Box>
      </ContentContainer>
    </Box>

    <Flex
      flex="1"
      minH={0}
      pb={footerHeight}
      position="relative"
      zIndex={1}
      align="center"
      justify="center"
    >
      <ContentContainer>
        <Text color="whiteAlpha.800" fontSize="lg" textAlign="center">
          Welcome to Flash Clapper
        </Text>
      </ContentContainer>
    </Flex>

    <Footer />
  </Box>
)
