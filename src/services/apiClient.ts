import axios, { type AxiosError, type InternalAxiosRequestConfig } from 'axios'
import {
  keycloak,
  loginWithKeycloak,
  refreshKeycloakToken,
} from '../auth/keycloak'

const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL ?? 'https://estore-api-7oid.onrender.com'
).replace(/\/+$/, '')

interface RetryableRequestConfig extends InternalAxiosRequestConfig {
  _retry?: boolean
}

export const apiClient = axios.create({
  baseURL: API_BASE_URL,
  timeout: 45_000,
  headers: {
    'Content-Type': 'application/json',
  },
})

apiClient.interceptors.request.use(async (config) => {
  let token = keycloak.token ?? null

  if (keycloak.authenticated) {
    try {
      token = await refreshKeycloakToken(30)
    } catch {
      token = keycloak.token ?? null
    }
  }

  if (token) {
    config.headers.Authorization = `Bearer ${token}`
  }

  return config
})

apiClient.interceptors.response.use(
  (response) => response,
  async (error: AxiosError) => {
    const originalRequest = error.config as RetryableRequestConfig | undefined

    if (error.response?.status === 401 && originalRequest) {
      if (!originalRequest._retry) {
        originalRequest._retry = true
        try {
          const freshToken = await refreshKeycloakToken(-1)
          if (freshToken) {
            originalRequest.headers.Authorization = `Bearer ${freshToken}`
            return apiClient(originalRequest)
          }
        } catch {
          // Refresh failed; fall through to redirect to Keycloak login.
        }
      }

      void loginWithKeycloak()
    }

    return Promise.reject(error)
  },
)
