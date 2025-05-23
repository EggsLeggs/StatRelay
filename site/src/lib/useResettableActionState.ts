import { useActionState, useEffect, useState } from 'react'

export const useResettableActionState = <T>(action: any, initialState: Awaited<T>) => {
  const [state, setState] = useState(initialState)
  const [data, formAction, isPending] = useActionState(action, initialState)

  useEffect(() => {
    if (!isPending) {
      setState(data)
    }
  }, [isPending])

  const resetState = () => setState(initialState)
  const updateState = (newState: Partial<Awaited<T>>) =>
    setState((prev) => ({ ...prev, ...newState }))

  return {
    state,
    formAction,
    isPending,
    resetState,
    updateState,
  }
}
