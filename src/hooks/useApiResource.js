import { useCallback, useEffect, useState } from 'react'

const loadingState = { status: 'loading', data: null, error: null }

export function useApiResource(load) {
  const [state, setState] = useState({ ...loadingState, source: load, attempt: 0, latest: null })
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    load({ signal: controller.signal })
      .then((data) => setState({ status: 'success', data, error: null, source: load, attempt, latest: data }))
      .catch((error) => {
        if (error.name === 'AbortError') return
        setState((previous) => ({ status: 'error', data: null, error, source: load, attempt, latest: previous.latest }))
      })
    return () => controller.abort()
  }, [load, attempt])

  const retry = useCallback(() => setAttempt((value) => value + 1), [])

  const current = state.source === load && state.attempt === attempt
  const { status, data, error } = current ? state : loadingState
  return { status, data, error, retry, latest: state.latest }
}
