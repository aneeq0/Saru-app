import type { ApiErrorBody } from '@/types/api'

export class ApiError extends Error {
  readonly status: number
  readonly code?: string
  readonly details?: Record<string, string[]>
  readonly requestId?: string
  readonly body?: ApiErrorBody

  constructor(status: number, body?: ApiErrorBody | string) {
    const message =
      typeof body === 'string'
        ? body
        : Array.isArray(body?.message)
          ? body.message.join(', ')
          : (body?.message ?? `Request failed with status ${status}`)
    super(message)
    this.name = 'ApiError'
    this.status = status
    if (typeof body !== 'string' && body) {
      this.code = body.code
      this.details = body.details
      this.requestId = body.requestId
      this.body = body
    }
  }

  get isUnauthorized() {
    return this.status === 401
  }

  get isForbidden() {
    return this.status === 403
  }

  get isNotFound() {
    return this.status === 404
  }

  get isConflict() {
    return this.status === 409
  }

  get isValidation() {
    return this.status === 422
  }

  get isRateLimited() {
    return this.status === 429
  }
}

export function getUserFacingErrorMessage(error: unknown): string {
  if (error instanceof ApiError) {
    const serverMessage = error.message?.trim()
    const isGeneric =
      !serverMessage || serverMessage === `Request failed with status ${error.status}`

    if (error.isUnauthorized) {
      // Prefer API message (e.g. invalid credentials) over a session-expiry toast on login.
      if (!isGeneric) return serverMessage
      return 'Invalid email or password.'
    }
    if (error.isForbidden) return 'You do not have permission to perform this action.'
    if (error.isNotFound) return 'The requested record was not found.'
    if (error.isConflict) return 'This record was updated by someone else. Please refresh and try again.'
    if (error.isRateLimited) return 'Too many requests. Please wait a moment and try again.'
    if (error.status >= 500) return 'A server error occurred. Please try again later.'
    if (error.status === 0 || error.status === 405) {
      return 'Cannot reach the API. Check that Vercel is configured to talk to Railway.'
    }
    if (!isGeneric) return serverMessage
    return 'An unexpected error occurred.'
  }
  if (error instanceof DOMException && error.name === 'AbortError') {
    return 'The request was cancelled.'
  }
  if (error instanceof TypeError) {
    return 'Unable to reach the server. Check your network connection.'
  }
  if (error instanceof Error) return error.message || 'An unexpected error occurred.'
  return 'An unexpected error occurred.'
}
