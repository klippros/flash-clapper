import { Flex, Text } from '@chakra-ui/react'

export interface MeterLabelRowProps {
  label: string
  value: number
}

export const MeterLabelRow = ({ label, value }: MeterLabelRowProps) => (
  <Flex justify="space-between" align="center">
    <Text color="whiteAlpha.800" fontSize="sm" fontWeight={600}>
      {label}
    </Text>
    <Text color="whiteAlpha.600" fontSize="xs">
      {Math.round(value)}
    </Text>
  </Flex>
)
