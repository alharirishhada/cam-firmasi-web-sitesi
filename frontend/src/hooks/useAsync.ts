import { useCallback, useEffect, useRef, useState } from 'react'

interface AsyncResult<T> {
  key: string
  data?: T
  error?: unknown
}

/**
 * Runs an async loader whenever `deps` change. Keeps the previous data while
 * reloading so lists do not flash empty between filter changes.
 */
export function useAsync<T>(loader: () => Promise<T>, deps: readonly unknown[]) {
  const loaderRef = useRef(loader)
  useEffect(() => {
    loaderRef.current = loader
  })

  const [reloadCount, setReloadCount] = useState(0)
  const key = `${JSON.stringify(deps)}#${reloadCount}`
  const [result, setResult] = useState<AsyncResult<T> | null>(null)

  useEffect(() => {
    let active = true
    loaderRef.current().then(
      (data) => active && setResult({ key, data }),
      (error: unknown) => active && setResult({ key, error }),
    )
    return () => {
      active = false
    }
  }, [key])

  const settled = result?.key === key
  const reload = useCallback(() => setReloadCount((count) => count + 1), [])

  return {
    data: result?.data,
    error: settled ? result.error : undefined,
    loading: !settled,
    /** True only before the first response arrives. */
    initialLoading: result === null,
    reload,
  }
}
