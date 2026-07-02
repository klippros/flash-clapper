import { Box, Flex, HStack, Link } from '@chakra-ui/react'
import { Route, Routes } from 'react-router-dom'
import flashClapperLogo from './assets/flash-clapper-logo.svg'
import klipprosLogo from './assets/klippros-logo.svg'
import { AppNavbar } from './components/AppNavbar'
import { ContentContainer } from './components/ContentContainer'
import { Footer } from './components/Footer'
import { toolbarControlSize } from './layout'
import { AboutPage } from './routes/AboutPage'
import { TestPage } from './routes/TestPage'

export const App = () => (
  <Box
    display="grid"
    gridTemplateRows="auto 1fr auto"
    h="100dvh"
    overflow="hidden"
    position="relative"
  >
    <Box as="header" flexShrink={0} position="relative" zIndex={1}>
      <ContentContainer>
        <Box py={4}>
          <Flex align="center" gap={4} minH={toolbarControlSize}>
            <HStack flex="1" gap={5} align="center" minW={0}>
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
            <AppNavbar />
          </Flex>
        </Box>
      </ContentContainer>
    </Box>

    <Flex
      as="main"
      minH={0}
      position="relative"
      zIndex={1}
      overflowY="auto"
      className="hide-scrollbar"
    >
      <Box w="full" minH="100%">
        <Routes>
          <Route path="/" element={<TestPage />} />
          <Route path="/about" element={<AboutPage />} />
        </Routes>
      </Box>
    </Flex>

    <Footer />
  </Box>
)
