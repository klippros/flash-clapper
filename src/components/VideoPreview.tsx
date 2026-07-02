import { Box } from '@chakra-ui/react'
import type { RefObject } from 'react'
import { videoPreviewMaxWidth } from '../layout'

export interface VideoPreviewProps {
  videoRef: RefObject<HTMLVideoElement | null>
}

export const VideoPreview = ({ videoRef }: VideoPreviewProps) => (
  <Box
    overflow="hidden"
    borderRadius="lg"
    borderWidth="1px"
    borderColor="whiteAlpha.200"
    bg="black"
    aspectRatio="16 / 9"
    w="full"
    maxW={videoPreviewMaxWidth}
    mx="auto"
  >
    <video
      ref={videoRef}
      autoPlay
      muted
      playsInline
      style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
    />
  </Box>
)
