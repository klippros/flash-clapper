import { Box, Heading, Stack, Text } from '@chakra-ui/react'
import { ContentContainer } from '../components/ContentContainer'
import { PrivacyCallout } from '../components/PrivacyCallout'
import { YouTubeShortEmbed } from '../components/YouTubeShortEmbed'

const OHNE_PIXEL_VIDEO_ID = '3Rh4uKpp3ew'

export const AboutPage = () => (
  <ContentContainer>
    <Box py={{ base: 6, md: 10 }} pb={10}>
      <Stack gap={8} maxW="720px" w="full" mx="auto">
        <Stack gap={3}>
          <Heading as="h1" size="2xl" color="white" fontFamily="Archivo Black, sans-serif">
            How Flash Clapper came to be
          </Heading>

          <Text color="whiteAlpha.800" fontSize="md" lineHeight="1.65">
            I saw this YouTube short about how ohnePixel painstakingly set up his new streaming PC,
            adjusting the latency of his webcam and microphone to match his desktop capture. While
            it was a funny video, the process sounded so manual and error prone, that I decided
            nobody should ever have to do this again.
          </Text>

          <YouTubeShortEmbed
            videoId={OHNE_PIXEL_VIDEO_ID}
            title="ohnePixel measuring streaming latency"
          />
        </Stack>

        <Stack gap={3}>
          <Heading as="h1" size="2xl" color="white" fontFamily="Archivo Black, sans-serif">
            How it works
          </Heading>
          <Text color="whiteAlpha.800" fontSize="md" lineHeight="1.65">
            Flash Clapper measures the hardware latency of your webcam and microphone in literally
            on click, so you can synchronize them with desktop capture in streaming software. Click
            the mouse, flash the screen white, and the app detects when your camera sees the flash
            and when your microphone hears the click.
          </Text>
        </Stack>

        <Stack gap={3}>
          <Heading as="h1" size="2xl" color="white" fontFamily="Archivo Black, sans-serif">
            Privacy
          </Heading>

          <PrivacyCallout />

          <Text color="whiteAlpha.700" fontSize="sm" lineHeight="1.65">
            Camera frames are sampled on a local canvas to measure brightness. Audio is analyzed
            with the Web Audio API to detect click levels. Nothing is uploaded, recorded to disk, or
            sent to a server. No account and no backend. The app runs entirely in your browser.
          </Text>
        </Stack>
      </Stack>
    </Box>
  </ContentContainer>
)
