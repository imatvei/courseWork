import { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react'
import { authAPI } from '../services/api'

const AuthContext = createContext(null)

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  // Restore the session from localStorage and validate the token with the API.
  useEffect(() => {
    let cancelled = false

    const restore = async () => {
      const token = localStorage.getItem('token')
      if (!token) {
        setLoading(false)
        return
      }

      const stored = localStorage.getItem('user')
      if (stored) {
        try {
          setUser(JSON.parse(stored))
        } catch {
          localStorage.removeItem('user')
        }
      }

      try {
        const me = await authAPI.getCurrentUser()
        if (!cancelled) {
          setUser(me)
          localStorage.setItem('user', JSON.stringify(me))
        }
      } catch {
        if (!cancelled) {
          localStorage.removeItem('token')
          localStorage.removeItem('refreshToken')
          localStorage.removeItem('user')
          setUser(null)
        }
      } finally {
        if (!cancelled) setLoading(false)
      }
    }

    restore()
    return () => {
      cancelled = true
    }
  }, [])

  const login = useCallback(
    async (email, password) => {
      const data = await authAPI.login({ email, password })
      // Login returns tokens only; fetch the profile afterwards.
      localStorage.setItem('token', data.access_token)
      if (data.refresh_token) {
        localStorage.setItem('refreshToken', data.refresh_token)
      }
      const me = await authAPI.getCurrentUser()
      localStorage.setItem('user', JSON.stringify(me))
      setUser(me)
      return me
    },
    [],
  )

  const register = useCallback(
    async (payload) => {
      const created = await authAPI.register(payload)
      // Log the user in right after a successful registration.
      try {
        await login(payload.email, payload.password)
      } catch {
        // Registration succeeded; the user can log in manually if auto-login fails.
      }
      return created
    },
    [login],
  )

  const logout = useCallback(async () => {
    try {
      await authAPI.logout()
    } catch {
      // Ignore network/logout errors — local session is cleared anyway.
    }
    localStorage.removeItem('token')
    localStorage.removeItem('refreshToken')
    localStorage.removeItem('user')
    setUser(null)
  }, [])

  const value = useMemo(
    () => ({
      user,
      loading,
      isAuthenticated: Boolean(user && localStorage.getItem('token')),
      isAdmin: user?.role === 'admin',
      login,
      register,
      logout,
      setUser,
    }),
    [user, loading, login, register, logout],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}

export function useAuth() {
  const ctx = useContext(AuthContext)
  if (!ctx) {
    throw new Error('useAuth must be used inside <AuthProvider>')
  }
  return ctx
}

export default AuthContext
