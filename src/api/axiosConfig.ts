import axios from 'axios'
import keycloak from './keycloak'

const TOKEN_MIN_VALIDITY = 30

const api = axios.create({
  baseURL:
    import.meta.env.VITE_API_URL ||
    (import.meta.env.DEV ? 'http://localhost:8082' : '/'),
  headers: {
    'Content-Type': 'application/json',
  },
})

let logoutInProgress = false

const terminateSession = async (): Promise<void> => {
  if (logoutInProgress) {
    return
  }

  logoutInProgress = true

  try {
    await keycloak.logout({
      redirectUri: window.location.origin,
    })
  } catch (error) {
    console.error('Failed to terminate Keycloak session.', error)
    keycloak.clearToken()
  } finally {
    logoutInProgress = false
  }
}

// Refresh the access token before authenticated API requests.
api.interceptors.request.use(
  async (config) => {
    if (!keycloak.authenticated) {
      return config
    }

    try {
      await keycloak.updateToken(TOKEN_MIN_VALIDITY)

      if (!keycloak.token) {
        throw new Error('Keycloak access token is unavailable.')
      }

      config.headers.Authorization = `Bearer ${keycloak.token}`

      return config
    } catch (error) {
      console.error('Failed to refresh Keycloak access token.', error)

      keycloak.clearToken()

      return Promise.reject(error)
    }
  },
  (error) => Promise.reject(error)
)

// Handle expired or invalid authenticated sessions.
api.interceptors.response.use(
  (response) => response,
  async (error) => {
    if (
      axios.isAxiosError(error) &&
      error.response?.status === 401 &&
      keycloak.authenticated
    ) {
      await terminateSession()
    }

    return Promise.reject(error)
  }
)

export default api