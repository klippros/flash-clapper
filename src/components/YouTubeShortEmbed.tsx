import { Box } from '@chakra-ui/react'

export interface YouTubeShortEmbedProps {
  videoId: string
  title: string
}

export const YouTubeShortEmbed = ({ videoId, title }: YouTubeShortEmbedProps) => (
  <Box>
    <Box
      maxW="360px"
      mx="auto"
      aspectRatio="9 / 16"
      borderRadius="lg"
      borderWidth="1px"
      borderColor="whiteAlpha.200"
      overflow="hidden"
      bg="black"
    >
      <iframe
        src={`https://www.youtube.com/embed/${videoId}?playsinline=1`}
        title={title}
        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
        allowFullScreen
        loading="lazy"
        referrerPolicy="strict-origin-when-cross-origin"
        style={{ width: '100%', height: '100%', border: 'none', display: 'block' }}
      />
    </Box>
  </Box>
)
