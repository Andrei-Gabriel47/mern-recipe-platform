import { useEffect, useState } from 'react'

export const useApi = (load) => {

  const [result, setResult] = useState(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {

    const controller = new AbortController()

    const execute = async () => {

      try {

        const data = await load(controller.signal)

        if (!controller.signal.aborted) {
          setResult({
            load,
            attempt,
            data,
            error: null
          })
        }

      } catch (error) {

        if (!controller.signal.aborted) {

          setResult({
            load,
            attempt,
            data: null,
            error: error.response?.data?.message
              || 'Nu s-au putut incarca datele.'
          })
        }
      }
    }

    execute()

    return () => controller.abort()

  }, [load, attempt])

  const current =
    result?.load === load &&
    result?.attempt === attempt
      ? result
      : null

  return {
    data: current?.data ?? null,
    error: current?.error ?? null,
    loading: current === null,
    retry: () => setAttempt(value => value + 1)
  }
}