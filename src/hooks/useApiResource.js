import { useCallback, useEffect, useState } from 'react'

const initialState = { status: 'loading', data: null, error: null }

export function useApiResource(load) {
  const [state, setState] = useState(initialState)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    load({ signal: controller.signal })
      .then((data) => setState({ status: 'success', data, error: null }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState({ status: 'error', data: null, error })
      })
    return () => controller.abort()
  }, [load, attempt])

  const retry = useCallback(() => {
    setState(initialState)
    setAttempt((value) => value + 1)
  }, [])

  return { ...state, retry }
}
