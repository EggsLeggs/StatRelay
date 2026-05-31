'use client'

import { useCallback, useEffect, useRef, useState } from 'react'

import { updateBotConnectionsFlowLayout } from '@/actions/botFlowLayout'
import type { FlowLayoutPosition } from '@/lib/connections-flow-layout'

function flushLayoutWithKeepalive(botId: string, layout: FlowLayoutPosition[] | null) {
  void fetch(`/api/bots/${botId}/connections-flow-layout`, {
    method: 'PUT',
    credentials: 'same-origin',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ layout }),
    keepalive: true,
  })
}

export function useConnectionsFlowLayoutSave(botId: string) {
  const [isSavingLayout, setIsSavingLayout] = useState(false)
  const botIdRef = useRef(botId)
  const pendingLayoutRef = useRef<FlowLayoutPosition[] | null | undefined>(undefined)
  const savingRef = useRef(false)

  useEffect(() => {
    botIdRef.current = botId
    pendingLayoutRef.current = undefined
    savingRef.current = false
    setIsSavingLayout(false)
  }, [botId])

  useEffect(() => {
    const flushOnLeave = () => {
      const layout = pendingLayoutRef.current
      if (layout !== undefined) {
        flushLayoutWithKeepalive(botIdRef.current, layout)
      }
    }

    window.addEventListener('pagehide', flushOnLeave)
    return () => {
      window.removeEventListener('pagehide', flushOnLeave)
      flushOnLeave()
    }
  }, [])

  const processQueue = useCallback(async () => {
    if (savingRef.current) return

    savingRef.current = true
    setIsSavingLayout(true)

    try {
      while (pendingLayoutRef.current !== undefined) {
        const layout = pendingLayoutRef.current
        const result = await updateBotConnectionsFlowLayout(botIdRef.current, layout)

        if (result.error) {
          return
        }

        if (pendingLayoutRef.current === layout) {
          pendingLayoutRef.current = undefined
        }
      }
    } finally {
      savingRef.current = false
      setIsSavingLayout(false)
    }
  }, [])

  const persistLayout = useCallback(
    (layout: FlowLayoutPosition[] | null) => {
      pendingLayoutRef.current = layout
      if (!savingRef.current) {
        void processQueue()
      }
    },
    [processQueue],
  )

  return { persistLayout, isSavingLayout }
}
