import { Badge, Flex, IconButton, Text } from '@chakra-ui/react'
import { faTrash } from '@fortawesome/free-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { useState } from 'react'
import type { TestResult } from '../../types/latency'
import { formatTestLabel } from '../../types/latency'
import { DeleteTestResultDialog } from '../DeleteTestResultDialog'

export interface TestResultRowProps {
  result: TestResult
  onDelete: (id: string) => void
}

const formatLatency = (value: number) => `${Math.round(value)} ms`

export const TestResultRow = ({ result, onDelete }: TestResultRowProps) => {
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false)
  const testLabel = formatTestLabel(result)

  return (
    <>
      <Flex
        align="center"
        gap={3}
        px={4}
        py={3}
        borderBottomWidth="1px"
        borderColor="whiteAlpha.100"
      >
        <Text color="white" fontSize="sm" fontWeight={600} minW="4.5rem">
          Test {result.index}
        </Text>
        <Text color="whiteAlpha.900" fontSize="sm" flex="1">
          Video {formatLatency(result.videoLatencyMs)}
        </Text>
        <Flex align="center" gap={2} flex="1">
          <Text color="whiteAlpha.900" fontSize="sm">
            Audio {formatLatency(result.audioLatencyMs)}
          </Text>
          {result.flags.videoOutlier && (
            <Badge colorPalette="orange" size="sm">
              Video outlier
            </Badge>
          )}
          {result.flags.audioOutlier && (
            <Badge colorPalette="orange" size="sm">
              Audio outlier
            </Badge>
          )}
        </Flex>
        <IconButton
          aria-label={`Delete ${testLabel}`}
          variant="ghost"
          color="red.300"
          size="sm"
          onClick={() => {
            setDeleteDialogOpen(true)
          }}
        >
          <FontAwesomeIcon icon={faTrash} />
        </IconButton>
      </Flex>

      <DeleteTestResultDialog
        open={deleteDialogOpen}
        testLabel={testLabel}
        onOpenChange={setDeleteDialogOpen}
        onConfirm={() => {
          onDelete(result.id)
        }}
      />
    </>
  )
}
