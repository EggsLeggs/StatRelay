'use client'

import { CircleNotch } from '@phosphor-icons/react/dist/csr/CircleNotch'

export default function DashboardLoading() {
  return (
    <div className="flex h-screen flex-row items-center justify-center gap-3">
      <CircleNotch className="animate-spin size-6" weight="bold" />
      <div>This page is loading</div>
    </div>
  )
}
