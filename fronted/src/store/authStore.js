import { create } from 'zustand'
import { persist, createJSONStorage } from 'zustand/middleware'
import { devtools } from 'zustand/middleware'
import authService from '../services/authService'

// ===========================
// AUTH STORE
// ===========================

const useAuthStore = create(
  devtools(
    persist(
      (set, get) => ({
        // ===========================
        // STATE
        // ===========================
        
        user: null,
        token: null,
        refreshToken: null,
        isAuthenticated: false,
        isLoading: false,
        error: null,
        
        // Session info
        sessionExpiry: null,
        lastActivity: null,
        
        // Login state
        loginAttempts: 0,
        isLockedOut: false,
        lockoutExpiry: null,
        
        // Two-factor authentication
        requires2FA: false,
        twoFactorToken: null,
        
        // Password reset
        resetToken: null,
        resetEmail: null,
        
        // OAuth
        oauthProvider: null,
        oauthState: null,

        // ===========================
        // ACTIONS - LOGIN & LOGOUT
        // ===========================

        login: async (credentials) => {
          set({ isLoading: true, error: null })

          try {
            // Check if locked out
            if (get().isLockedOut) {
              const now = Date.now()
              if (now < get().lockoutExpiry) {
                const remainingMinutes = Math.ceil((get().lockoutExpiry - now) / 60000)
                throw new Error(`Аккаунт заблокирован. Попробуйте через ${remainingMinutes} мин.`)
              } else {
                // Lockout expired
                set({ isLockedOut: false, lockoutExpiry: null, loginAttempts: 0 })
              }
            }

            const result = await authService.login(credentials)

            if (!result.success) {
              // Increment login attempts
              const attempts = get().loginAttempts + 1
              set({ loginAttempts: attempts })

              // Lock account after 5 failed attempts
              if (attempts >= 5) {
                const lockoutExpiry = Date.now() + (15 * 60 * 1000) // 15 minutes
                set({ 
                  isLockedOut: true, 
                  lockoutExpiry,
                  error: 'Слишком много неудачных попыток. Аккаунт заблокирован на 15 минут.'
                })
              } else {
                set({ error: result.error })
              }

              set({ isLoading: false })
              return result
            }

            // Check if 2FA is required
            if (result.requires2FA) {
              set({
                requires2FA: true,
                twoFactorToken: result.twoFactorToken,
                isLoading: false
              })
              return result
            }

            // Successful login
            const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000) // 24 hours

            set({
              user: result.user,
              token: result.token,
              refreshToken: result.refreshToken,
              isAuthenticated: true,
              isLoading: false,
              error: null,
              loginAttempts: 0,
              isLockedOut: false,
              lockoutExpiry: null,
              sessionExpiry,
              lastActivity: Date.now()
            })

            // Set token in auth service
            authService.setToken(result.token)

            // Start session monitoring
            get().startSessionMonitoring()

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка входа' 
            })
            return { success: false, error: error.message }
          }
        },

        verify2FA: async (code) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.verify2FA({
              token: get().twoFactorToken,
              code
            })

            if (!result.success) {
              set({ isLoading: false, error: result.error })
              return result
            }

            const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000)

            set({
              user: result.user,
              token: result.token,
              refreshToken: result.refreshToken,
              isAuthenticated: true,
              isLoading: false,
              error: null,
              requires2FA: false,
              twoFactorToken: null,
              sessionExpiry,
              lastActivity: Date.now()
            })

            authService.setToken(result.token)
            get().startSessionMonitoring()

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка проверки кода' 
            })
            return { success: false, error: error.message }
          }
        },

        logout: async () => {
          set({ isLoading: true })

          try {
            await authService.logout()
          } catch (error) {
            console.error('Logout error:', error)
          } finally {
            // Clear all auth data
            set({
              user: null,
              token: null,
              refreshToken: null,
              isAuthenticated: false,
              isLoading: false,
              error: null,
              sessionExpiry: null,
              lastActivity: null,
              requires2FA: false,
              twoFactorToken: null,
              resetToken: null,
              resetEmail: null,
              oauthProvider: null,
              oauthState: null
            })

            authService.clearToken()
            get().stopSessionMonitoring()
          }
        },

        // ===========================
        // ACTIONS - REGISTRATION
        // ===========================

        register: async (userData) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.register(userData)

            if (!result.success) {
              set({ isLoading: false, error: result.error })
              return result
            }

            // Auto-login after registration if email verification not required
            if (result.token) {
              const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000)

              set({
                user: result.user,
                token: result.token,
                refreshToken: result.refreshToken,
                isAuthenticated: true,
                isLoading: false,
                sessionExpiry,
                lastActivity: Date.now()
              })

              authService.setToken(result.token)
              get().startSessionMonitoring()
            } else {
              set({ isLoading: false })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка регистрации' 
            })
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - EMAIL VERIFICATION
        // ===========================

        verifyEmail: async (token) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.verifyEmail(token)

            if (!result.success) {
              set({ isLoading: false, error: result.error })
              return result
            }

            // Update user if already logged in
            if (get().isAuthenticated && result.user) {
              set({ 
                user: result.user,
                isLoading: false 
              })
            } else {
              set({ isLoading: false })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка подтверждения email' 
            })
            return { success: false, error: error.message }
          }
        },

        resendVerificationEmail: async () => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.resendVerificationEmail()

            set({ isLoading: false })
            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка отправки письма' 
            })
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - PASSWORD RESET
        // ===========================

        requestPasswordReset: async (email) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.requestPasswordReset(email)

            if (result.success) {
              set({ 
                resetEmail: email,
                isLoading: false 
              })
            } else {
              set({ isLoading: false, error: result.error })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка сброса пароля' 
            })
            return { success: false, error: error.message }
          }
        },

        resetPassword: async (token, newPassword) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.resetPassword(token, newPassword)

            if (result.success) {
              set({ 
                resetToken: null,
                resetEmail: null,
                isLoading: false 
              })
            } else {
              set({ isLoading: false, error: result.error })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка установки пароля' 
            })
            return { success: false, error: error.message }
          }
        },

        changePassword: async (currentPassword, newPassword) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.changePassword(currentPassword, newPassword)

            set({ isLoading: false })
            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка смены пароля' 
            })
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - OAUTH
        // ===========================

        initiateOAuth: async (provider) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.initiateOAuth(provider)

            if (result.success) {
              set({ 
                oauthProvider: provider,
                oauthState: result.state,
                isLoading: false 
              })

              // Redirect to OAuth URL
              window.location.href = result.url
            } else {
              set({ isLoading: false, error: result.error })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка OAuth авторизации' 
            })
            return { success: false, error: error.message }
          }
        },

        handleOAuthCallback: async (code, state) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.handleOAuthCallback(
              get().oauthProvider,
              code,
              state
            )

            if (!result.success) {
              set({ 
                isLoading: false, 
                error: result.error,
                oauthProvider: null,
                oauthState: null 
              })
              return result
            }

            const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000)

            set({
              user: result.user,
              token: result.token,
              refreshToken: result.refreshToken,
              isAuthenticated: true,
              isLoading: false,
              error: null,
              oauthProvider: null,
              oauthState: null,
              sessionExpiry,
              lastActivity: Date.now()
            })

            authService.setToken(result.token)
            get().startSessionMonitoring()

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка OAuth callback',
              oauthProvider: null,
              oauthState: null
            })
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - TOKEN MANAGEMENT
        // ===========================

        refreshAuthToken: async () => {
          const refreshToken = get().refreshToken

          if (!refreshToken) {
            return { success: false, error: 'No refresh token' }
          }

          try {
            const result = await authService.refreshToken(refreshToken)

            if (!result.success) {
              // Refresh failed, logout user
              get().logout()
              return result
            }

            const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000)

            set({
              token: result.token,
              refreshToken: result.refreshToken,
              sessionExpiry,
              lastActivity: Date.now()
            })

            authService.setToken(result.token)

            return result

          } catch (error) {
            get().logout()
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - USER PROFILE
        // ===========================

        updateProfile: async (userData) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.updateProfile(userData)

            if (!result.success) {
              set({ isLoading: false, error: result.error })
              return result
            }

            set({
              user: { ...get().user, ...result.user },
              isLoading: false
            })

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка обновления профиля' 
            })
            return { success: false, error: error.message }
          }
        },

        updateAvatar: async (file) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.updateAvatar(file)

            if (!result.success) {
              set({ isLoading: false, error: result.error })
              return result
            }

            set({
              user: { ...get().user, avatar: result.avatar },
              isLoading: false
            })

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка загрузки аватара' 
            })
            return { success: false, error: error.message }
          }
        },

        deleteAccount: async (password) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.deleteAccount(password)

            if (!result.success) {
              set({ isLoading: false, error: result.error })
              return result
            }

            // Logout after account deletion
            get().logout()

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка удаления аккаунта' 
            })
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - SESSION MANAGEMENT
        // ===========================

        startSessionMonitoring: () => {
          // Auto-refresh token before expiry
          const refreshInterval = setInterval(() => {
            const sessionExpiry = get().sessionExpiry
            const now = Date.now()
            
            // Refresh 5 minutes before expiry
            if (sessionExpiry && now >= sessionExpiry - (5 * 60 * 1000)) {
              get().refreshAuthToken()
            }
          }, 60000) // Check every minute

          // Store interval ID
          set({ sessionRefreshInterval: refreshInterval })

          // Track user activity
          const activityEvents = ['mousedown', 'keydown', 'scroll', 'touchstart']
          
          const updateActivity = () => {
            set({ lastActivity: Date.now() })
          }

          activityEvents.forEach(event => {
            document.addEventListener(event, updateActivity)
          })

          // Logout after 30 minutes of inactivity
          const inactivityInterval = setInterval(() => {
            const lastActivity = get().lastActivity
            const now = Date.now()
            const inactivityThreshold = 30 * 60 * 1000 // 30 minutes

            if (lastActivity && now - lastActivity >= inactivityThreshold) {
              get().logout()
            }
          }, 60000) // Check every minute

          set({ inactivityInterval })
        },

        stopSessionMonitoring: () => {
          const refreshInterval = get().sessionRefreshInterval
          const inactivityInterval = get().inactivityInterval

          if (refreshInterval) {
            clearInterval(refreshInterval)
          }

          if (inactivityInterval) {
            clearInterval(inactivityInterval)
          }
        },

        extendSession: () => {
          const sessionExpiry = Date.now() + (24 * 60 * 60 * 1000)
          set({ 
            sessionExpiry,
            lastActivity: Date.now() 
          })
        },

        // ===========================
        // ACTIONS - PREFERENCES
        // ===========================

        updatePreferences: async (preferences) => {
          try {
            const result = await authService.updatePreferences(preferences)

            if (result.success) {
              set({
                user: { 
                  ...get().user, 
                  preferences: { ...get().user?.preferences, ...preferences }
                }
              })
            }

            return result

          } catch (error) {
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - NOTIFICATIONS
        // ===========================

        updateNotificationSettings: async (settings) => {
          try {
            const result = await authService.updateNotificationSettings(settings)

            if (result.success) {
              set({
                user: { 
                  ...get().user, 
                  notificationSettings: { ...get().user?.notificationSettings, ...settings }
                }
              })
            }

            return result

          } catch (error) {
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - PRIVACY
        // ===========================

        updatePrivacySettings: async (settings) => {
          try {
            const result = await authService.updatePrivacySettings(settings)

            if (result.success) {
              set({
                user: { 
                  ...get().user, 
                  privacySettings: { ...get().user?.privacySettings, ...settings }
                }
              })
            }

            return result

          } catch (error) {
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - 2FA SETUP
        // ===========================

        enable2FA: async () => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.enable2FA()

            if (result.success) {
              set({ isLoading: false })
            } else {
              set({ isLoading: false, error: result.error })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка настройки 2FA' 
            })
            return { success: false, error: error.message }
          }
        },

        confirm2FA: async (code) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.confirm2FA(code)

            if (result.success) {
              set({
                user: { ...get().user, twoFactorEnabled: true },
                isLoading: false
              })
            } else {
              set({ isLoading: false, error: result.error })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка подтверждения 2FA' 
            })
            return { success: false, error: error.message }
          }
        },

        disable2FA: async (code) => {
          set({ isLoading: true, error: null })

          try {
            const result = await authService.disable2FA(code)

            if (result.success) {
              set({
                user: { ...get().user, twoFactorEnabled: false },
                isLoading: false
              })
            } else {
              set({ isLoading: false, error: result.error })
            }

            return result

          } catch (error) {
            set({ 
              isLoading: false, 
              error: error.message || 'Ошибка отключения 2FA' 
            })
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // ACTIONS - SESSIONS
        // ===========================

        getSessions: async () => {
          try {
            const result = await authService.getSessions()
            return result

          } catch (error) {
            return { success: false, error: error.message }
          }
        },

        revokeSession: async (sessionId) => {
          try {
            const result = await authService.revokeSession(sessionId)
            return result

          } catch (error) {
            return { success: false, error: error.message }
          }
        },

        revokeAllSessions: async () => {
          try {
            const result = await authService.revokeAllSessions()
            
            if (result.success) {
              // Logout current session
              get().logout()
            }

            return result

          } catch (error) {
            return { success: false, error: error.message }
          }
        },

        // ===========================
        // SELECTORS & UTILITIES
        // ===========================

        clearError: () => set({ error: null }),

        isSessionExpired: () => {
          const sessionExpiry = get().sessionExpiry
          return sessionExpiry ? Date.now() >= sessionExpiry : false
        },

        getSessionTimeRemaining: () => {
          const sessionExpiry = get().sessionExpiry
          if (!sessionExpiry) return 0
          
          const remaining = sessionExpiry - Date.now()
          return Math.max(0, remaining)
        },

        hasPermission: (permission) => {
          const user = get().user
          if (!user) return false
          
          // Admin has all permissions
          if (user.role === 'admin') return true
          
          return user.permissions?.includes(permission) || false
        },

        hasRole: (role) => {
          const user = get().
          user
          if (!user) return false
          
          return user.role === role
        },

        isEmailVerified: () => {
          const user = get().user
          return user?.emailVerified || false
        },

        is2FAEnabled: () => {
          const user = get().user
          return user?.twoFactorEnabled || false
        },

        getUserFullName: () => {
          const user = get().user
          if (!user) return ''
          
          return `${user.firstName || ''} ${user.lastName || ''}`.trim()
        },

        getUserInitials: () => {
          const user = get().user
          if (!user) return ''
          
          const firstInitial = user.firstName?.[0] || ''
          const lastInitial = user.lastName?.[0] || ''
          
          return `${firstInitial}${lastInitial}`.toUpperCase()
        },

        // ===========================
        // HYDRATION & INITIALIZATION
        // ===========================

        hydrate: async () => {
          const token = get().token
          
          if (!token) {
            return
          }

          // Check if token is expired
          if (get().isSessionExpired()) {
            // Try to refresh
            const refreshResult = await get().refreshAuthToken()
            if (!refreshResult.success) {
              get().logout()
              return
            }
          }

          // Set token in auth service
          authService.setToken(token)

          // Get current user
          try {
            const result = await authService.getCurrentUser()
            
            if (result.success) {
              set({ 
                user: result.user,
                isAuthenticated: true 
              })

              // Start session monitoring
              get().startSessionMonitoring()
            } else {
              get().logout()
            }
          } catch (error) {
            console.error('Hydration error:', error)
            get().logout()
          }
        },

        // ===========================
        // RESET STORE
        // ===========================

        reset: () => {
          set({
            user: null,
            token: null,
            refreshToken: null,
            isAuthenticated: false,
            isLoading: false,
            error: null,
            sessionExpiry: null,
            lastActivity: null,
            loginAttempts: 0,
            isLockedOut: false,
            lockoutExpiry: null,
            requires2FA: false,
            twoFactorToken: null,
            resetToken: null,
            resetEmail: null,
            oauthProvider: null,
            oauthState: null
          })

          authService.clearToken()
          get().stopSessionMonitoring()
        }
      }),
      {
        name: 'auth-storage',
        storage: createJSONStorage(() => localStorage),
        partialize: (state) => ({
          user: state.user,
          token: state.token,
          refreshToken: state.refreshToken,
          isAuthenticated: state.isAuthenticated,
          sessionExpiry: state.sessionExpiry,
          lastActivity: state.lastActivity
        })
      }
    ),
    { name: 'AuthStore' }
  )
)

export default useAuthStore

// ===========================
// SELECTORS
// ===========================

// Basic selectors
export const selectUser = (state) => state.user
export const selectToken = (state) => state.token
export const selectIsAuthenticated = (state) => state.isAuthenticated
export const selectIsLoading = (state) => state.isLoading
export const selectError = (state) => state.error

// Computed selectors
export const selectUserFullName = (state) => state.getUserFullName()
export const selectUserInitials = (state) => state.getUserInitials()
export const selectIsEmailVerified = (state) => state.isEmailVerified()
export const selectIs2FAEnabled = (state) => state.is2FAEnabled()
export const selectSessionTimeRemaining = (state) => state.getSessionTimeRemaining()
export const selectIsSessionExpired = (state) => state.isSessionExpired()

// Permission selectors
export const selectHasPermission = (permission) => (state) => state.hasPermission(permission)
export const selectHasRole = (role) => (state) => state.hasRole(role)

// ===========================
// HOOKS
// ===========================

// Get user info
export const useUser = () => useAuthStore(selectUser)
export const useIsAuthenticated = () => useAuthStore(selectIsAuthenticated)
export const useAuthLoading = () => useAuthStore(selectIsLoading)
export const useAuthError = () => useAuthStore(selectError)

// Get computed values
export const useUserFullName = () => useAuthStore(selectUserFullName)
export const useUserInitials = () => useAuthStore(selectUserInitials)

// Permission hooks
export const useHasPermission = (permission) => {
  return useAuthStore((state) => state.hasPermission(permission))
}

export const useHasRole = (role) => {
  return useAuthStore((state) => state.hasRole(role))
}

export const useIsAdmin = () => {
  return useAuthStore((state) => state.hasRole('admin'))
}

// Session hooks
export const useSessionTimeRemaining = () => {
  return useAuthStore(selectSessionTimeRemaining)
}

export const useIsSessionExpired = () => {
  return useAuthStore(selectIsSessionExpired)
}

// ===========================
// AUTH ACTIONS HOOKS
// ===========================

export const useLogin = () => {
  const login = useAuthStore((state) => state.login)
  return login
}

export const useLogout = () => {
  const logout = useAuthStore((state) => state.logout)
  return logout
}

export const useRegister = () => {
  const register = useAuthStore((state) => state.register)
  return register
}

export const useUpdateProfile = () => {
  const updateProfile = useAuthStore((state) => state.updateProfile)
  return updateProfile
}

// ===========================
// MIDDLEWARE & HELPERS
// ===========================

// Auto-hydrate on mount
export const initializeAuth = async () => {
  const hydrate = useAuthStore.getState().hydrate
  await hydrate()
}

// Check authentication
export const checkAuth = () => {
  const isAuthenticated = useAuthStore.getState().isAuthenticated
  const isSessionExpired = useAuthStore.getState().isSessionExpired()
  
  return isAuthenticated && !isSessionExpired
}

// Require authentication
export const requireAuth = () => {
  const isAuth = checkAuth()
  
  if (!isAuth) {
    throw new Error('Authentication required')
  }
  
  return true
}

// Get auth headers
export const getAuthHeaders = () => {
  const token = useAuthStore.getState().token
  
  if (!token) {
    return {}
  }
  
  return {
    Authorization: `Bearer ${token}`
  }
}

// ===========================
// CONSTANTS
// ===========================

export const USER_ROLES = {
  ADMIN: 'admin',
  MODERATOR: 'moderator',
  USER: 'user',
  GUEST: 'guest'
}

export const PERMISSIONS = {
  // Users
  VIEW_USERS: 'view_users',
  CREATE_USERS: 'create_users',
  EDIT_USERS: 'edit_users',
  DELETE_USERS: 'delete_users',
  
  // Ideas
  VIEW_IDEAS: 'view_ideas',
  CREATE_IDEAS: 'create_ideas',
  EDIT_IDEAS: 'edit_ideas',
  DELETE_IDEAS: 'delete_ideas',
  PUBLISH_IDEAS: 'publish_ideas',
  
  // Projects
  VIEW_PROJECTS: 'view_projects',
  CREATE_PROJECTS: 'create_projects',
  EDIT_PROJECTS: 'edit_projects',
  DELETE_PROJECTS: 'delete_projects',
  MANAGE_PROJECTS: 'manage_projects',
  
  // Teams
  VIEW_TEAMS: 'view_teams',
  CREATE_TEAMS: 'create_teams',
  EDIT_TEAMS: 'edit_teams',
  DELETE_TEAMS: 'delete_teams',
  MANAGE_TEAMS: 'manage_teams',
  
  // Content moderation
  MODERATE_CONTENT: 'moderate_content',
  MODERATE_COMMENTS: 'moderate_comments',
  
  // System
  VIEW_ANALYTICS: 'view_analytics',
  MANAGE_SETTINGS: 'manage_settings',
  MANAGE_ROLES: 'manage_roles'
}

export const AUTH_ERRORS = {
  INVALID_CREDENTIALS: 'Неверный email или пароль',
  EMAIL_NOT_VERIFIED: 'Email не подтвержден',
  ACCOUNT_LOCKED: 'Аккаунт заблокирован',
  ACCOUNT_DISABLED: 'Аккаунт отключен',
  SESSION_EXPIRED: 'Сессия истекла',
  TOKEN_INVALID: 'Недействительный токен',
  TOKEN_EXPIRED: 'Токен истек',
  UNAUTHORIZED: 'Не авторизован',
  FORBIDDEN: 'Доступ запрещен',
  TWO_FACTOR_REQUIRED: 'Требуется двухфакторная аутентификация',
  INVALID_2FA_CODE: 'Неверный код 2FA'
}

export const SESSION_DURATION = {
  SHORT: 1 * 60 * 60 * 1000, // 1 hour
  MEDIUM: 8 * 60 * 60 * 1000, // 8 hours
  LONG: 24 * 60 * 60 * 1000, // 24 hours
  EXTENDED: 7 * 24 * 60 * 60 * 1000 // 7 days
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

export const isTokenExpired = (token) => {
  if (!token) return true
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    const expiry = payload.exp * 1000 // Convert to milliseconds
    return Date.now() >= expiry
  } catch (error) {
    return true
  }
}

export const getTokenExpiry = (token) => {
  if (!token) return null
  
  try {
    const payload = JSON.parse(atob(token.split('.')[1]))
    return new Date(payload.exp * 1000)
  } catch (error) {
    return null
  }
}

export const formatSessionTime = (milliseconds) => {
  const seconds = Math.floor(milliseconds / 1000)
  const minutes = Math.floor(seconds / 60)
  const hours = Math.floor(minutes / 60)
  const days = Math.floor(hours / 24)
  
  if (days > 0) return `${days}д ${hours % 24}ч`
  if (hours > 0) return `${hours}ч ${minutes % 60}м`
  if (minutes > 0) return `${minutes}м`
  return `${seconds}с`
}

export const validatePassword = (password) => {
  const errors = []
  
  if (password.length < 8) {
    errors.push('Пароль должен содержать минимум 8 символов')
  }
  
  if (!/[A-Z]/.test(password)) {
    errors.push('Пароль должен содержать хотя бы одну заглавную букву')
  }
  
  if (!/[a-z]/.test(password)) {
    errors.push('Пароль должен содержать хотя бы одну строчную букву')
  }
  
  if (!/[0-9]/.test(password)) {
    errors.push('Пароль должен содержать хотя бы одну цифру')
  }
  
  if (!/[!@#$%^&*(),.?":{}|<>]/.test(password)) {
    errors.push('Пароль должен содержать хотя бы один специальный символ')
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

export const getPasswordStrength = (password) => {
  let strength = 0
  
  if (password.length >= 8) strength += 1
  if (password.length >= 12) strength += 1
  if (/[a-z]/.test(password)) strength += 1
  if (/[A-Z]/.test(password)) strength += 1
  if (/[0-9]/.test(password)) strength += 1
  if (/[!@#$%^&*(),.?":{}|<>]/.test(password)) strength += 1
  
  if (strength <= 2) return { level: 'weak', color: 'red', label: 'Слабый' }
  if (strength <= 4) return { level: 'medium', color: 'yellow', label: 'Средний' }
  return { level: 'strong', color: 'green', label: 'Сильный' }
}

export const validateEmail = (email) => {
  const regex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return regex.test(email)
}

export const sanitizeUserData = (user) => {
  if (!user) return null
  
  const { password, twoFactorSecret, ...sanitized } = user
  return sanitized
}

// ===========================
// AUTH GUARDS
// ===========================

export const createAuthGuard = (requiredPermission) => {
  return () => {
    const hasPermission = useAuthStore.getState().hasPermission(requiredPermission)
    const isAuthenticated = useAuthStore.getState().isAuthenticated
    
    return isAuthenticated && hasPermission
  }
}

export const createRoleGuard = (requiredRole) => {
  return () => {
    const hasRole = useAuthStore.getState().hasRole(requiredRole)
    const isAuthenticated = useAuthStore.getState().isAuthenticated
    
    return isAuthenticated && hasRole
  }
}

// Admin guard
export const useAdminGuard = createRoleGuard(USER_ROLES.ADMIN)

// Moderator guard
export const useModeratorGuard = createRoleGuard(USER_ROLES.MODERATOR)

// ===========================
// DEVTOOLS
// ===========================

export const getAuthState = () => {
  return useAuthStore.getState()
}

export const debugAuth = () => {
  const state = getAuthState()
  
  console.group('🔐 Auth Store Debug')
  console.log('User:', state.user)
  console.log('Authenticated:', state.isAuthenticated)
  console.log('Token:', state.token ? '***' : 'null')
  console.log('Session Expiry:', state.sessionExpiry ? new Date(state.sessionExpiry) : 'null')
  console.log('Session Expired:', state.isSessionExpired())
  console.log('Time Remaining:', formatSessionTime(state.getSessionTimeRemaining()))
  console.log('Email Verified:', state.isEmailVerified())
  console.log('2FA Enabled:', state.is2FAEnabled())
  console.log('Loading:', state.isLoading)
  console.log('Error:', state.error)
  console.groupEnd()
}

// ===========================
// TESTING UTILITIES
// ===========================

export const mockLogin = (userData = {}) => {
  const mockUser = {
    id: '1',
    email: 'test@example.com',
    firstName: 'Test',
    lastName: 'User',
    role: USER_ROLES.USER,
    emailVerified: true,
    twoFactorEnabled: false,
    permissions: [PERMISSIONS.VIEW_IDEAS, PERMISSIONS.CREATE_IDEAS],
    ...userData
  }
  
  const mockToken = 'mock-jwt-token'
  const sessionExpiry = Date.now() + SESSION_DURATION.LONG
  
  useAuthStore.setState({
    user: mockUser,
    token: mockToken,
    refreshToken: 'mock-refresh-token',
    isAuthenticated: true,
    sessionExpiry,
    lastActivity: Date.now(),
    error: null
  })
  
  return mockUser
}

export const mockLogout = () => {
  useAuthStore.getState().reset()
}

export const setAuthError = (error) => {
  useAuthStore.setState({ error })
}

export const setAuthLoading = (isLoading) => {
  useAuthStore.setState({ isLoading })
}

// ===========================
// PERSISTENCE HELPERS
// ===========================

export const clearAuthStorage = () => {
  localStorage.removeItem('auth-storage')
  sessionStorage.removeItem('auth-storage')
}

export const exportAuthState = () => {
  const state = getAuthState()
  return JSON.stringify(state, null, 2)
}

export const importAuthState = (stateJson) => {
  try {
    const state = JSON.parse(stateJson)
    useAuthStore.setState(state)
    return true
  } catch (error) {
    console.error('Failed to import auth state:', error)
    return false
  }
}

// ===========================
// EVENT LISTENERS
// ===========================

// Listen for storage changes (multi-tab sync)
if (typeof window !== 'undefined') {
  window.addEventListener('storage', (event) => {
    if (event.key === 'auth-storage') {
      const newState = event.newValue ? JSON.parse(event.newValue) : null
      
      if (!newState || !newState.state.isAuthenticated) {
        // User logged out in another tab
        useAuthStore.getState().logout()
      } else {
        // Update state from another tab
        useAuthStore.setState(newState.state)
      }
    }
  })
}

// Listen for focus to refresh session
if (typeof window !== 'undefined') {
  let lastFocusTime = Date.now()
  
  window.addEventListener('focus', () => {
    const now = Date.now()
    const timeSinceLastFocus = now - lastFocusTime
    
    // If more than 5 minutes since last focus, check auth
    if (timeSinceLastFocus > 5 * 60 * 1000) {
      const isAuth = checkAuth()
      if (isAuth) {
        useAuthStore.getState().extendSession()
      } else {
        useAuthStore.getState().logout()
      }
    }
    
    lastFocusTime = now
  })
}

// ===========================
// EXPORTS
// ===========================

export {
  useAuthStore,
  initializeAuth,
  checkAuth,
  requireAuth,
  getAuthHeaders,
  isTokenExpired,
  getTokenExpiry,
  formatSessionTime,
  validatePassword,
  getPasswordStrength,
  validateEmail,
  sanitizeUserData,
  createAuthGuard,
  createRoleGuard,
  getAuthState,
  debugAuth,
  mockLogin,
  mockLogout,
  setAuthError,
  setAuthLoading,
  clearAuthStorage,
  exportAuthState,
  importAuthState
}