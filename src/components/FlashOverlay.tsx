import { Box } from '@chakra-ui/react'

export interface FlashOverlayProps {
  visible: boolean
}

export const FlashOverlay = ({ visible }: FlashOverlayProps) =>
  visible ? (
    <Box position="fixed" inset={0} bg="white" zIndex={9999} pointerEvents="none" aria-hidden />
  ) : null
