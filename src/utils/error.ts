import axios from 'axios'
import type { ApiResponse } from '../types/api'

export interface ParsedApiError {
  title: string
  message: string
  status?: number
  isUnauthorized: boolean
  isForbidden: boolean
  isColdStartOrNetwork: boolean
}

function formatValidationDetails(data: unknown): string | null {
  if (!data || typeof data !== 'object' || Array.isArray(data)) {
    return null
  }
  const entries = Object.entries(data as Record<string, unknown>)
    .filter(([, value]) => typeof value === 'string' || Array.isArray(value))
    .map(([field, value]) => {
      const detail = Array.isArray(value) ? value.join(', ') : String(value)
      return `${field}: ${detail}`
    })

  return entries.length > 0 ? entries.join(' • ') : null
}

export function parseApiError(error: unknown): ParsedApiError {
  if (axios.isAxiosError(error)) {
    const status = error.response?.status
    const payload = error.response?.data as Partial<ApiResponse<unknown>> | undefined
    const serverMessage =
      typeof payload?.message === 'string' && payload.message.trim().length > 0
        ? payload.message
        : undefined
    const validationDetails = formatValidationDetails(payload?.data)

    // Render free-tier cold start, timeout, or upstream waking up
    if (
      error.code === 'ECONNABORTED' ||
      (!error.response && error.message === 'Network Error') ||
      status === 502 ||
      status === 503 ||
      status === 504
    ) {
      return {
        title: 'Backend Service Starting Up',
        message:
          'Unable to reach estore-api right now. Render services may take 30–60 seconds to wake from a cold start—please retry in a moment.',
        status,
        isUnauthorized: false,
        isForbidden: false,
        isColdStartOrNetwork: true,
      }
    }

    if (status === 401) {
      return {
        title: 'Session Expired (401 Unauthorized)',
        message:
          serverMessage ??
          'Your authentication token was rejected or expired. Please sign in again.',
        status,
        isUnauthorized: true,
        isForbidden: false,
        isColdStartOrNetwork: false,
      }
    }

    if (status === 403) {
      return {
        title: 'Permission Denied (403 Forbidden)',
        message:
          serverMessage ??
          'You do not have permission to perform this action. Confirm your account has the ADMIN role and the JWT includes audience "estore-api".',
        status,
        isUnauthorized: false,
        isForbidden: true,
        isColdStartOrNetwork: false,
      }
    }

    const combinedMessage = [serverMessage ?? error.message, validationDetails]
      .filter(Boolean)
      .join(' — ')

    return {
      title: status ? `Request Failed (HTTP ${status})` : 'Request Failed',
      message: combinedMessage || 'An unexpected API error occurred.',
      status,
      isUnauthorized: false,
      isForbidden: false,
      isColdStartOrNetwork: false,
    }
  }

  if (error instanceof Error) {
    return {
      title: 'Unexpected Error',
      message: error.message,
      isUnauthorized: false,
      isForbidden: false,
      isColdStartOrNetwork: false,
    }
  }

  return {
    title: 'Unexpected Error',
    message: 'An unknown error occurred. Please try again.',
    isUnauthorized: false,
    isForbidden: false,
    isColdStartOrNetwork: false,
  }
}
