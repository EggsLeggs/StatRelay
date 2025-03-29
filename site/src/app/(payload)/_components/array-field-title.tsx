'use client'
import type { Data } from 'payload'
import { useRowLabel } from '@payloadcms/ui'

function ArrayFieldTitle({
  labelPrefix,
  labelValueField,
}: {
  labelPrefix: string
  labelValueField: string
}) {
  const { data, rowNumber } = useRowLabel<Data>()
  const displayOptionValue =
    labelValueField && data ? data[labelValueField as keyof Data] : undefined
  return (
    <>
      {displayOptionValue
        ? displayOptionValue
        : `${labelPrefix} ${String(rowNumber).padStart(2, '0')}`}
    </>
  )
}

export default ArrayFieldTitle
