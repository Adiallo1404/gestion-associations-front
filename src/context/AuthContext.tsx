import { createContext, useContext, useState, useEffect } from 'react'
import type { ReactNode } from 'react'
import keycloak from '../api/keycloak'
import type { UserInfo } from '../types/auth'
import type { GlobalRole } from '../hooks/useRole'

interface AuthContextType {
  isAuthenticated: boolean
  user: UserInfo | null
  role: GlobalRole
  login: () => Promise<void>
  logout: () => void
  loading: boolean
}

interface AuthSession {
  isAuthenticated: boolean
  user: UserInfo | null
  role: GlobalRole
}

const AuthContext = createContext<AuthContextType | null>(null)

const extractRoleFromToken = (): GlobalRole => {
  const roles = keycloak.tokenParsed?.realm_access?.roles ?? []

  if (roles.includes('SUPER_ADMIN')) return 'SUPER_ADMIN'
  if (roles.includes('ADMIN')) return 'ADMIN'
  if (roles.includes('USER')) return 'USER'

  return null
}

const buildUserFromToken = (): UserInfo | null => {
  const token = keycloak.tokenParsed

  if (!token?.sub) {
    return null
  }

  return {
    id: token.sub,
    email: token.email ?? token.preferred_username ?? '',
    firstName: token.given_name ?? '',
    lastName: token.family_name ?? '',
    globalRole: extractRoleFromToken() ?? undefined,
  } as UserInfo
}

const getAuthSession = (): AuthSession => {
  if (!keycloak.authenticated || !keycloak.tokenParsed) {
    return {
      isAuthenticated: false,
      user: null,
      role: null,
    }
  }

  return {
    isAuthenticated: true,
    user: buildUserFromToken(),
    role: extractRoleFromToken(),
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [session, setSession] = useState<AuthSession>(getAuthSession)

  useEffect(() => {
    const synchronizeSession = () => {
      setSession(getAuthSession())
    }

    const clearSession = () => {
      setSession({
        isAuthenticated: false,
        user: null,
        role: null,
      })
    }

    const previousAuthSuccess = keycloak.onAuthSuccess
    const previousRefreshSuccess = keycloak.onAuthRefreshSuccess
    const previousRefreshError = keycloak.onAuthRefreshError
    const previousAuthLogout = keycloak.onAuthLogout

    keycloak.onAuthSuccess = () => {
      previousAuthSuccess?.()
      synchronizeSession()
    }

    keycloak.onAuthRefreshSuccess = () => {
      previousRefreshSuccess?.()
      synchronizeSession()
    }

    keycloak.onAuthRefreshError = () => {
      previousRefreshError?.()
      keycloak.clearToken()
      clearSession()
    }

    keycloak.onAuthLogout = () => {
      previousAuthLogout?.()
      clearSession()
    }

    synchronizeSession()

    return () => {
      keycloak.onAuthSuccess = previousAuthSuccess
      keycloak.onAuthRefreshSuccess = previousRefreshSuccess
      keycloak.onAuthRefreshError = previousRefreshError
      keycloak.onAuthLogout = previousAuthLogout
    }
  }, [])

  const login = async (): Promise<void> => {
    await keycloak.login()
  }

  const logout = (): void => {
    void keycloak.logout({
      redirectUri: window.location.origin,
    }).catch((error: unknown) => {
      console.error('Failed to terminate Keycloak session.', error)

      keycloak.clearToken()

      setSession({
        isAuthenticated: false,
        user: null,
        role: null,
      })
    })
  }

  return (
    <AuthContext.Provider
      value={{
        isAuthenticated: session.isAuthenticated,
        user: session.user,
        role: session.role,
        login,
        logout,
        loading: false,
      }}
    >
      {children}
    </AuthContext.Provider>
  )
}

export function useAuth() {
  const context = useContext(AuthContext)

  if (!context) {
    throw new Error('useAuth must be used within AuthProvider')
  }

  return context
}