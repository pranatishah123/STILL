import { API_BASE_URL } from '../config'

export type ApiErrorKind = 'network' | 'timeout' | 'http' | 'invalid_json' | 'invalid_response'

export class ApiError extends Error {
  readonly kind: ApiErrorKind
  readonly status?: number

  constructor(message: string, kind: ApiErrorKind = 'invalid_response', status?: number) {
    super(message)
    this.name = 'ApiError'
    this.kind = kind
    this.status = status
  }
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

function serverErrorMessage(payload: unknown): string | undefined {
  if (!isRecord(payload)) return undefined

  const error = payload.error
  if (typeof error === 'string' && error.trim()) return error.trim()
  if (isRecord(error) && typeof error.message === 'string' && error.message.trim()) {
    return error.message.trim()
  }
  if (typeof payload.message === 'string' && payload.message.trim()) return payload.message.trim()
  return undefined
}

function timeoutError(): ApiError {
  return new ApiError('This is taking longer than expected. Please try again.', 'timeout')
}

export interface ApiPostOptions {
  timeoutMs?: number
}

export async function apiPost<T>(
  path: string,
  body: unknown,
  options: ApiPostOptions = {},
): Promise<T> {
  const controller = new AbortController()
  const timeoutId = setTimeout(() => controller.abort(), options.timeoutMs ?? 20_000)

  try {
    let response: Response
    try {
      response = await fetch(`${API_BASE_URL}${path}`, {
        method: 'POST',
        headers: {
          Accept: 'application/json',
          'Content-Type': 'application/json',
        },
        body: JSON.stringify(body),
        signal: controller.signal,
      })
    } catch {
      if (controller.signal.aborted) throw timeoutError()
      throw new ApiError("We couldn't connect to STILL. Check your connection and try again.", 'network')
    }

    if (!response.ok) {
      let payload: unknown
      try {
        payload = await response.json()
      } catch {
        if (controller.signal.aborted) throw timeoutError()
      }

      throw new ApiError(
        serverErrorMessage(payload) ?? "The request couldn't be completed. Please try again.",
        'http',
        response.status,
      )
    }

    try {
      return await response.json() as T
    } catch {
      if (controller.signal.aborted) throw timeoutError()
      throw new ApiError("We couldn't read the server's response. Please try again.", 'invalid_json')
    }
  } finally {
    clearTimeout(timeoutId)
  }
}
