import api, { setAuthToken, clearAuth, handleAPIError } from './api'
import { jwtDecode } from 'jwt-decode'

// ===========================
// AUTH SERVICE CLASS
// ===========================

class AuthService {
  constructor() {
    this.tokenKey = 'token'
    this.userKey = 'user'
    this.refreshTokenKey = 'refreshToken'
    this.tokenExpiryKey = 'tokenExpiry'
    this.rememberMeKey = 'rememberMe'
    
    // Initialize auth state on service creation
    this.initializeAuth()
  }

  // ===========================
  // INITIALIZATION
  // ===========================

  initializeAuth() {
    const token = this.getToken()
    if (token) {
      if (this.isTokenExpired(token)) {
        this.logout()
      } else {
        setAuthToken(token)
        this.scheduleTokenRefresh()
      }
    }
  }

  // ===========================
  // REGISTRATION
  // ===========================

  async register(userData) {
    try {
      const response = await api.post('/auth/register', {
        firstName: userData.firstName,
        lastName: userData.lastName,
        email: userData.email,
        password: userData.password,
        confirmPassword: userData.confirmPassword,
        agreeToTerms: userData.agreeToTerms,
      })

      const { token, user, refreshToken } = response.data

      // Save auth data
      this.saveAuthData(token, user, refreshToken)

      return {
        success: true,
        user,
        message: 'Регистрация успешна! Проверьте email для подтверждения.'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message,
        errors: apiError.errors
      }
    }
  }

  // ===========================
  // LOGIN
  // ===========================

  async login(credentials, rememberMe = false) {
    try {
      const response = await api.post('/auth/login', {
        email: credentials.email,
        password: credentials.password,
      })

      const { token, user, refreshToken } = response.data

      // Save auth data
      this.saveAuthData(token, user, refreshToken, rememberMe)

      // Schedule token refresh
      this.scheduleTokenRefresh()

      return {
        success: true,
        user,
        message: 'Вход выполнен успешно!'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message,
        errors: apiError.errors
      }
    }
  }

  // ===========================
  // SOCIAL LOGIN
  // ===========================

  async loginWithGoogle(googleToken) {
    try {
      const response = await api.post('/auth/google', {
        token: googleToken
      })

      const { token, user, refreshToken } = response.data
      this.saveAuthData(token, user, refreshToken)
      this.scheduleTokenRefresh()

      return {
        success: true,
        user,
        message: 'Вход через Google выполнен успешно!'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async loginWithGithub(githubCode) {
    try {
      const response = await api.post('/auth/github', {
        code: githubCode
      })

      const { token, user, refreshToken } = response.data
      this.saveAuthData(token, user, refreshToken)
      this.scheduleTokenRefresh()

      return {
        success: true,
        user,
        message: 'Вход через GitHub выполнен успешно!'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async loginWithLinkedIn(linkedInCode) {
    try {
      const response = await api.post('/auth/linkedin', {
        code: linkedInCode
      })

      const { token, user, refreshToken } = response.data
      this.saveAuthData(token, user, refreshToken)
      this.scheduleTokenRefresh()

      return {
        success: true,
        user,
        message: 'Вход через LinkedIn выполнен успешно!'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // LOGOUT
  // ===========================

  async logout() {
    try {
      // Call logout endpoint to invalidate token on server
      await api.post('/auth/logout')
    } catch (error) {
      console.error('Logout error:', error)
    } finally {
      // Clear local data regardless of server response
      this.clearAuthData()
      clearAuth()
      
      // Clear token refresh timer
      if (this.refreshTimer) {
        clearTimeout(this.refreshTimer)
        this.refreshTimer = null
      }

      return {
        success: true,
        message: 'Выход выполнен успешно'
      }
    }
  }

  // ===========================
  // GET CURRENT USER
  // ===========================

  async getCurrentUser() {
    try {
      const response = await api.get('/auth/me')
      const user = response.data.user

      // Update stored user data
      this.saveUser(user)

      return {
        success: true,
        user
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      
      // If unauthorized, clear auth data
      if (apiError.status === 401) {
        this.clearAuthData()
      }

      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // UPDATE PROFILE
  // ===========================

  async updateProfile(profileData) {
    try {
      const response = await api.put('/auth/profile', profileData)
      const user = response.data.user

      // Update stored user data
      this.saveUser(user)

      return {
        success: true,
        user,
        message: 'Профиль успешно обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message,
        errors: apiError.errors
      }
    }
  }

  // ===========================
  // CHANGE PASSWORD
  // ===========================

  async changePassword(passwordData) {
    try {
      await api.put('/auth/password', {
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
        confirmPassword: passwordData.confirmPassword,
      })

      return {
        success: true,
        message: 'Пароль успешно изменен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message,
        errors: apiError.errors
      }
    }
  }

  // ===========================
  // FORGOT PASSWORD
  // ===========================

  async forgotPassword(email) {
    try {
      await api.post('/auth/forgot-password', { email })

      return {
        success: true,
        message: 'Ссылка для восстановления пароля отправлена на email'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // RESET PASSWORD
  // ===========================

  async resetPassword(token, newPassword, confirmPassword) {
    try {
      await api.post('/auth/reset-password', {
        token,
        newPassword,
        confirmPassword
      })

      return {
        success: true,
        message: 'Пароль успешно сброшен. Теперь вы можете войти с новым паролем.'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message,
        errors: apiError.errors
      }
    }
  }

  // ===========================
  // EMAIL VERIFICATION
  // ===========================

  async verifyEmail(token) {
    try {
      const response = await api.post('/auth/verify-email', { token })

      return {
        success: true,
        message: 'Email успешно подтвержден!'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async resendVerification() {
    try {
      await api.post('/auth/resend-verification')

      return {
        success: true,
        message: 'Письмо с подтверждением отправлено повторно'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // TWO-FACTOR AUTHENTICATION
  // ===========================

  async enable2FA() {
    try {
      const response = await api.post('/auth/2fa/enable')

      return {
        success: true,
        data: response.data,
        message: '2FA включен. Сканируйте QR-код в приложении аутентификатора.'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async verify2FA(code) {
    try {
      await api.post('/auth/2fa/verify', { code })

      return {
        success: true,
        message: '2FA успешно подтвержден'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async disable2FA(password) {
    try {
      await api.post('/auth/2fa/disable', { password })

      return {
        success: true,
        message: '2FA отключен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async get2FABackupCodes() {
    try {
      const response = await api.get('/auth/2fa/backup-codes')

      return {
        success: true,
        codes: response.data.codes
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // TOKEN MANAGEMENT
  // ===========================

  async refreshToken() {
    try {
      const refreshToken = this.getRefreshToken()
      
      if (!refreshToken) {
        throw new Error('No refresh token available')
      }

      const response = await api.post('/auth/refresh', { refreshToken })
      const { token, user, refreshToken: newRefreshToken } = response.data

      // Update auth data
      this.saveAuthData(token, user, newRefreshToken)
      this.scheduleTokenRefresh()

      return {
        success: true,
        token
      }
    } catch (error) {
      // If refresh fails, logout user
      this.logout()
      
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  scheduleTokenRefresh() {
    const token = this.getToken()
    if (!token) return

    try {
      const decoded = jwtDecode(token)
      const expiresIn = decoded.exp * 1000 - Date.now()
      
      // Refresh token 5 minutes before expiry
      const refreshTime = expiresIn - (5 * 60 * 1000)

      if (refreshTime > 0) {
        this.refreshTimer = setTimeout(() => {
          this.refreshToken()
        }, refreshTime)
      }
    } catch (error) {
      console.error('Error scheduling token refresh:', error)
    }
  }

  // ===========================
  // TOKEN VALIDATION
  // ===========================

  isTokenExpired(token) {
    try {
      const decoded = jwtDecode(token)
      const currentTime = Date.now() / 1000
      
      return decoded.exp < currentTime
    } catch (error) {
      return true
    }
  }

  getTokenExpiry(token) {
    try {
      const decoded = jwtDecode(token)
      return decoded.exp * 1000
    } catch (error) {
      return null
    }
  }

  isTokenValid(token) {
    if (!token) return false
    
    try {
      const decoded = jwtDecode(token)
      const currentTime = Date.now() / 1000
      
      return decoded.exp > currentTime
    } catch (error) {
      return false
    }
  }

  // ===========================
  // LOCAL STORAGE MANAGEMENT
  // ===========================

  saveAuthData(token, user, refreshToken, rememberMe = false) {
    const storage = rememberMe ? localStorage : sessionStorage
    
    // Save to appropriate storage
    storage.setItem(this.tokenKey, token)
    storage.setItem(this.userKey, JSON.stringify(user))
    
    if (refreshToken) {
      storage.setItem(this.refreshTokenKey, refreshToken)
    }

    // Always save to localStorage for persistence check
    localStorage.setItem(this.rememberMeKey, rememberMe.toString())
    
    if (rememberMe) {
      const expiry = this.getTokenExpiry(token)
      if (expiry) {
        storage.setItem(this.tokenExpiryKey, expiry.toString())
      }
    }

    // Set auth token in API headers
    setAuthToken(token)
  }

  saveUser(user) {
    const storage = this.getStorage()
    storage.setItem(this.userKey, JSON.stringify(user))
  }

  clearAuthData() {
    // Clear from both storages
    localStorage.removeItem(this.tokenKey)
    localStorage.removeItem(this.userKey)
    localStorage.removeItem(this.refreshTokenKey)
    localStorage.removeItem(this.tokenExpiryKey)
    localStorage.removeItem(this.rememberMeKey)
    
    sessionStorage.removeItem(this.tokenKey)
    sessionStorage.removeItem(this.userKey)
    sessionStorage.removeItem(this.refreshTokenKey)
    sessionStorage.removeItem(this.tokenExpiryKey)
  }

  getStorage() {
    const rememberMe = localStorage.getItem(this.rememberMeKey) === 'true'
    return rememberMe ? localStorage : sessionStorage
  }

  // ===========================
  // GETTERS
  // ===========================

  getToken() {
    return this.getStorage().getItem(this.tokenKey)
  }

  getRefreshToken() {
    return this.getStorage().getItem(this.refreshTokenKey)
  }

  getUser() {
    const userStr = this.getStorage().getItem(this.userKey)
    try {
      return userStr ? JSON.parse(userStr) : null
    } catch (error) {
      console.error('Error parsing user data:', error)
      return null
    }
  }

  isAuthenticated() {
    const token = this.getToken()
    return token && this.isTokenValid(token)
  }

  getUserRole() {
    const user = this.getUser()
    return user?.role || null
  }

  hasRole(role) {
    const userRole = this.getUserRole()
    return userRole === role
  }

  hasPermission(permission) {
    const user = this.getUser()
    return user?.permissions?.includes(permission) || false
  }

  isAdmin() {
    return this.hasRole('admin')
  }

  isModerator() {
    return this.hasRole('moderator') || this.isAdmin()
  }

  // ===========================
  // SESSION MANAGEMENT
  // ===========================

  async checkSession() {
    if (!this.isAuthenticated()) {
      return {
        success: false,
        authenticated: false
      }
    }

    const result = await this.getCurrentUser()
    
    return {
      success: result.success,
      authenticated: result.success,
      user: result.user
    }
  }

  async validateSession() {
    const token = this.getToken()
    
    if (!token) {
      return false
    }

    if (this.isTokenExpired(token)) {
      // Try to refresh token
      const result = await this.refreshToken()
      return result.success
    }

    return true
  }

  // ===========================
  // ACCOUNT MANAGEMENT
  // ===========================

  async deleteAccount(password) {
    try {
      await api.delete('/auth/account', {
        data: { password }
      })

      // Clear auth data
      this.clearAuthData()
      clearAuth()

      return {
        success: true,
        message: 'Аккаунт успешно удален'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deactivateAccount(password) {
    try {
      await api.post('/auth/account/deactivate', { password })

      // Clear auth data
      this.clearAuthData()
      clearAuth()

      return {
        success: true,
        message: 'Аккаунт деактивирован'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async reactivateAccount(email, password) {
    try {
      const response = await api.post('/auth/account/reactivate', {
        email,
        password
      })

      const { token, user, refreshToken } = response.data
      this.saveAuthData(token, user, refreshToken)

      return {
        success: true,
        user,
        message: 'Аккаунт успешно активирован'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // SECURITY
  // ===========================

  async getActiveSessions() {
    try {
      const response = await api.get('/auth/sessions')

      return {
        success: true,
        sessions: response.data.sessions
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async revokeSession(sessionId) {
    try {
      await api.delete(`/auth/sessions/${sessionId}`)

      return {
        success: true,
        message: 'Сессия успешно отозвана'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async revokeAllSessions() {
    try {
      await api.delete('/auth/sessions')

      // Logout current session
      this.logout()

      return {
        success: true,
        message: 'Все сессии отозваны'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getSecurityLog() {
    try {
      const response = await api.get('/auth/security-log')

      return {
        success: true,
        logs: response.data.logs
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // PREFERENCES
  // ===========================

  async updateNotificationSettings(settings) {
    try {
      await api.put('/auth/preferences/notifications', settings)

      return {
        success: true,
        message: 'Настройки уведомлений обновлены'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updatePrivacySettings(settings) {
    try {
      await api.put('/auth/preferences/privacy', settings)

      return {
        success: true,
        message: 'Настройки приватности обновлены'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getPreferences() {
    try {
      const response = await api.get('/auth/preferences')

      return {
        success: true,
        preferences: response.data.preferences
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  // ===========================
  // UTILITY METHODS
  // ===========================

  getUserAvatar() {
    const user = this.getUser()
    return user?.avatar || null
  }

  getUserFullName() {
    const user = this.getUser()
    if (!user) return null
    return `${user.firstName} ${user.lastName}`.trim()
  }

  getUserInitials() {
    const user = this.getUser()
    if (!user) return '??'
    
    const first = user.firstName?.[0] || ''
    const last = user.lastName?.[0] || ''
    return `${first}${last}`.toUpperCase()
  }

  getUserEmail() {
    const user = this.getUser()
    return user?.email || null
  }

  isEmailVerified() {
    const user = this.getUser()
    return user?.emailVerified || false
  }

  has2FAEnabled() {
    const user = this.getUser()
    return user?.twoFactorEnabled || false
  }
}

// ===========================
// CREATE AND EXPORT INSTANCE
// ===========================

const authService = new AuthService()

export default authService

// ===========================
// NAMED EXPORTS
// ===========================

export {
  authService,
  AuthService
}

// ===========================
// HELPER FUNCTIONS
// ===========================

/**
 * Check if user has any of the specified roles
 */
export const hasAnyRole = (roles = []) => {
  const userRole = authService.getUserRole()
  return roles.includes(userRole)
}

/**
 * Check if user has all of the specified permissions
 */
export const hasAllPermissions = (permissions = []) => {
  return permissions.every(permission => authService.hasPermission(permission))
}

/**
 * Check if user has any of the specified permissions
 */
export const hasAnyPermission = (permissions = []) => {
  return permissions.some(permission => authService.hasPermission(permission))
}

/**
 * Format user display name
 */
export const formatUserDisplayName = (user) => {
  if (!user) return 'Unknown User'
  
  if (user.displayName) return user.displayName
  if (user.firstName && user.lastName) return `${user.firstName} ${user.lastName}`
  if (user.firstName) return user.firstName
  if (user.email) return user.email.split('@')[0]
  
  return 'User'
}

/**
 * Get user badge color based on role
 */
export const getUserBadgeColor = (role) => {
  const colors = {
    admin: 'red',
    moderator: 'purple',
    premium: 'yellow',
    verified: 'blue',
    user: 'gray'
  }
  
  return colors[role] || colors.user
}

/**
 * Check if user subscription is active
 */
export const hasActiveSubscription = () => {
  const user = authService.getUser()
  if (!user?.subscription) return false
  
  const expiryDate = new Date(user.subscription.expiresAt)
  return expiryDate > new Date() && user.subscription.status === 'active'
}

/**
 * Get user subscription tier
 */
export const getSubscriptionTier = () => {
  const user = authService.getUser()
  return user?.subscription?.tier || 'free'
}

/**
 * Check if user is premium
 */
export const isPremiumUser = () => {
  const tier = getSubscriptionTier()
  return ['premium', 'pro', 'enterprise'].includes(tier)
}

/**
 * Get days until subscription expires
 */
export const getDaysUntilSubscriptionExpiry = () => {
  const user = authService.getUser()
  if (!user?.subscription?.expiresAt) return null
  
  const expiryDate = new Date(user.subscription.expiresAt)
  const today = new Date()
  const diffTime = expiryDate - today
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  
  return diffDays > 0 ? diffDays : 0
}

/**
 * Format last login time
 */
export const formatLastLogin = (lastLogin) => {
  if (!lastLogin) return 'Never'
  
  const date = new Date(lastLogin)
  const now = new Date()
  const diffMs = now - date
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffMins < 1) return 'Just now'
  if (diffMins < 60) return `${diffMins} minute${diffMins > 1 ? 's' : ''} ago`
  if (diffHours < 24) return `${diffHours} hour${diffHours > 1 ? 's' : ''} ago`
  if (diffDays < 7) return `${diffDays} day${diffDays > 1 ? 's' : ''} ago`
  
  return date.toLocaleDateString()
}

/**
 * Validate password strength
 */
export const validatePasswordStrength = (password) => {
  const minLength = 8
  const hasUpperCase = /[A-Z]/.test(password)
  const hasLowerCase = /[a-z]/.test(password)
  const hasNumbers = /\d/.test(password)
  const hasSpecialChar = /[!@#$%^&*(),.?":{}|<>]/.test(password)
  
  let strength = 0
  const feedback = []
  
  if (password.length >= minLength) {
    strength += 20
  } else {
    feedback.push(`Минимум ${minLength} символов`)
  }
  
  if (hasUpperCase) {
    strength += 20
  } else {
    feedback.push('Добавьте заглавные буквы')
  }
  
  if (hasLowerCase) {
    strength += 20
  } else {
    feedback.push('Добавьте строчные буквы')
  }
  
  if (hasNumbers) {
    strength += 20
  } else {
    feedback.push('Добавьте цифры')
  }
  
  if (hasSpecialChar) {
    strength += 20
  } else {
    feedback.push('Добавьте специальные символы')
  }
  
  let level = 'weak'
  if (strength >= 80) level = 'strong'
  else if (strength >= 60) level = 'good'
  else if (strength >= 40) level = 'medium'
  
  return {
    strength,
    level,
    feedback,
    isValid: strength >= 60
  }
}

/**
 * Validate email format
 */
export const validateEmail = (email) => {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/
  return emailRegex.test(email)
}

/**
 * Sanitize user input
 */
export const sanitizeInput = (input) => {
  if (typeof input !== 'string') return input
  
  return input
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#x27;')
    .replace(/\//g, '&#x2F;')
    .trim()
}

/**
 * Generate random password
 */
export const generateRandomPassword = (length = 12) => {
  const uppercase = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ'
  const lowercase = 'abcdefghijklmnopqrstuvwxyz'
  const numbers = '0123456789'
  const special = '!@#$%^&*()_+-=[]{}|;:,.<>?'
  
  const allChars = uppercase + lowercase + numbers + special
  let password = ''
  
  // Ensure at least one of each type
  password += uppercase[Math.floor(Math.random() * uppercase.length)]
  password += lowercase[Math.floor(Math.random() * lowercase.length)]
  password += numbers[Math.floor(Math.random() * numbers.length)]
  password += special[Math.floor(Math.random() * special.length)]
  
  // Fill remaining length
  for (let i = password.length; i < length; i++) {
    password += allChars[Math.floor(Math.random() * allChars.length)]
  }
  
  // Shuffle password
  return password.split('').sort(() => Math.random() - 0.5).join('')
}

/**
 * Check if password is compromised (simple check)
 */
export const isCommonPassword = (password) => {
  const commonPasswords = [
    'password', '123456', '12345678', 'qwerty', 'abc123',
    'password123', '111111', '123123', 'admin', 'letmein',
    'welcome', 'monkey', '1234567890', 'password1', 'qwerty123'
  ]
  
  return commonPasswords.includes(password.toLowerCase())
}

/**
 * Format user status
 */
export const formatUserStatus = (status) => {
  const statusMap = {
    active: { label: 'Активен', color: 'green' },
    inactive: { label: 'Неактивен', color: 'gray' },
    suspended: { label: 'Заблокирован', color: 'red' },
    pending: { label: 'Ожидает', color: 'yellow' },
    banned: { label: 'Забанен', color: 'red' }
  }
  
  return statusMap[status] || { label: status, color: 'gray' }
}

/**
 * Calculate account age
 */
export const getAccountAge = (createdAt) => {
  if (!createdAt) return null
  
  const created = new Date(createdAt)
  const now = new Date()
  const diffMs = now - created
  const diffDays = Math.floor(diffMs / 86400000)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)
  
  if (diffYears > 0) {
    return `${diffYears} ${diffYears === 1 ? 'год' : 'лет'}`
  } else if (diffMonths > 0) {
    return `${diffMonths} ${diffMonths === 1 ? 'месяц' : 'месяцев'}`
  } else if (diffDays > 0) {
    return `${diffDays} ${diffDays === 1 ? 'день' : 'дней'}`
  } else {
    return 'Сегодня'
  }
}

/**
 * Get user avatar URL with fallback
 */
export const getUserAvatarUrl = (user, size = 'medium') => {
  if (!user) return null
  
  const sizes = {
    small: 32,
    medium: 64,
    large: 128,
    xlarge: 256
  }
  
  if (user.avatar) {
    const sizeParam = sizes[size] || sizes.medium
    return `${user.avatar}?size=${sizeParam}`
  }
  
  // Fallback to initials avatar
  const initials = authService.getUserInitials()
  return `https://ui-avatars.com/api/?name=${initials}&size=${sizes[size] || sizes.medium}&background=random`
}

/**
 * Check if user can perform action
 */
export const canPerformAction = (action, resource) => {
  const user = authService.getUser()
  if (!user) return false
  
  // Admin can do everything
  if (authService.isAdmin()) return true
  
  // Check specific permissions
  const permissionKey = `${action}_${resource}`
  return authService.hasPermission(permissionKey)
}

/**
 * Get user profile completion percentage
 */
export const getProfileCompletion = (user) => {
  if (!user) return 0
  
  const fields = [
    'firstName',
    'lastName',
    'email',
    'avatar',
    'bio',
    'location',
    'website',
    'phone',
    'company',
    'jobTitle'
  ]
  
  let completed = 0
  fields.forEach(field => {
    if (user[field] && user[field].toString().trim() !== '') {
      completed++
    }
  })
  
  return Math.round((completed / fields.length) * 100)
}

/**
 * Format user timezone
 */
export const getUserTimezone = () => {
  const user = authService.getUser()
  return user?.timezone || Intl.DateTimeFormat().resolvedOptions().timeZone
}

/**
 * Convert UTC time to user timezone
 */
export const convertToUserTimezone = (utcDate) => {
  const timezone = getUserTimezone()
  return new Date(utcDate).toLocaleString('ru-RU', { timeZone: timezone })
}

/**
 * Check if user is online
 */
export const isUserOnline = (lastSeen) => {
  if (!lastSeen) return false
  
  const fiveMinutesAgo = new Date(Date.now() - 5 * 60 * 1000)
  return new Date(lastSeen) > fiveMinutesAgo
}

/**
 * Get user badge based on achievements
 */
export const getUserBadges = (user) => {
  if (!user) return []
  
  const badges = []
  
  if (user.emailVerified) {
    badges.push({ name: 'Verified', icon: 'check-circle', color: 'blue' })
  }
  
  if (authService.isAdmin()) {
    badges.push({ name: 'Admin', icon: 'shield', color: 'red' })
  } else if (authService.isModerator()) {
    badges.push({ name: 'Moderator', icon: 'shield', color: 'purple' })
  }
  
  if (isPremiumUser()) {
    badges.push({ name: 'Premium', icon: 'star', color: 'yellow' })
  }
  
  if (user.verified) {
    badges.push({ name: 'Verified Account', icon: 'badge-check', color: 'green' })
  }
  
  const accountAge = getAccountAge(user.createdAt)
  if (accountAge && accountAge.includes('лет')) {
    badges.push({ name: 'Veteran', icon: 'trophy', color: 'orange' })
  }
  
  return badges
}

/**
 * Format user social links
 */
export const formatSocialLinks = (user) => {
  if (!user?.socialLinks) return []
  
  const platforms = [
    { key: 'github', icon: 'github', label: 'GitHub' },
    { key: 'linkedin', icon: 'linkedin', label: 'LinkedIn' },
    { key: 'twitter', icon: 'twitter', label: 'Twitter' },
    { key: 'facebook', icon: 'facebook', label: 'Facebook' },
    { key: 'instagram', icon: 'instagram', label: 'Instagram' },
    { key: 'youtube', icon: 'youtube', label: 'YouTube' },
    { key: 'portfolio', icon: 'globe', label: 'Portfolio' }
  ]
  
  return platforms
    .filter(platform => user.socialLinks[platform.key])
    .map(platform => ({
      ...platform,
      url: user.socialLinks[platform.key]
    }))
}

/**
 * Validate user registration data
 */
export const validateRegistrationData = (data) => {
  const errors = {}
  
  if (!data.firstName?.trim()) {
    errors.firstName = 'Имя обязательно'
  }
  
  if (!data.lastName?.trim()) {
    errors.lastName = 'Фамилия обязательна'
  }
  
  if (!data.email?.trim()) {
    errors.email = 'Email обязателен'
  } else if (!validateEmail(data.email)) {
    errors.email = 'Неверный формат email'
  }
  
  if (!data.password) {
    errors.password = 'Пароль обязателен'
  } else {
    const passwordValidation = validatePasswordStrength(data.password)
    if (!passwordValidation.isValid) {
      errors.password = passwordValidation.feedback.join(', ')
    }
  }
  
  if (data.password !== data.confirmPassword) {
    errors.confirmPassword = 'Пароли не совпадают'
  }
  
  if (!data.agreeToTerms) {
    errors.agreeToTerms = 'Необходимо принять условия использования'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Validate login data
 */
export const validateLoginData = (data) => {
  const errors = {}
  
  if (!data.email?.trim()) {
    errors.email = 'Email обязателен'
  } else if (!validateEmail(data.email)) {
    errors.email = 'Неверный формат email'
  }
  
  if (!data.password) {
    errors.password = 'Пароль обязателен'
  }
  
  return {
    isValid: Object.keys(errors).length === 0,
    errors
  }
}

/**
 * Generate auth redirect URL
 */
export const generateAuthRedirectUrl = (provider, callbackUrl) => {
  const baseUrl = import.meta.env.VITE_API_URL || 'http://localhost:5000'
  const encodedCallback = encodeURIComponent(callbackUrl || window.location.origin)
  
  return `${baseUrl}/api/auth/${provider}?redirect=${encodedCallback}`
}

/**
 * Parse JWT token
 */
export const parseJWT = (token) => {
  try {
    return jwtDecode(token)
  } catch (error) {
    console.error('Error parsing JWT:', error)
    return null
  }
}

/**
 * Get token expiry in readable format
 */
export const getTokenExpiryReadable = (token) => {
  const expiry = authService.getTokenExpiry(token)
  if (!expiry) return null
  
  const date = new Date(expiry)
  const now = new Date()
  const diffMs = date - now
  const diffMins = Math.floor(diffMs / 60000)
  const diffHours = Math.floor(diffMs / 3600000)
  const diffDays = Math.floor(diffMs / 86400000)
  
  if (diffDays > 0) return `Истекает через ${diffDays} ${diffDays === 1 ? 'день' : 'дней'}`
  if (diffHours > 0) return `Истекает через ${diffHours} ${diffHours === 1 ? 'час' : 'часов'}`
  if (diffMins > 0) return `Истекает через ${diffMins} ${diffMins === 1 ? 'минуту' : 'минут'}`
  
  return 'Токен истек'
}

/**
 * Check if user needs to update password
 */
export const needsPasswordUpdate = (user) => {
  if (!user?.passwordUpdatedAt) return true
  
  const lastUpdate = new Date(user.passwordUpdatedAt)
  const ninetyDaysAgo = new Date(Date.now() - 90 * 24 * 60 * 60 * 1000)
  
  return lastUpdate < ninetyDaysAgo
}

/**
 * Get security score
 */
export const getSecurityScore = (user) => {
  if (!user) return 0
  
  let score = 0
  const maxScore = 100
  
  // Email verified
  if (user.emailVerified) score += 20
  
  // 2FA enabled
  if (user.twoFactorEnabled) score += 30
  
  // Password strength (assuming stored in user object)
  if (user.passwordStrength === 'strong') score += 20
  else if (user.passwordStrength === 'good') score += 15
  else if (user.passwordStrength === 'medium') score += 10
  
  // Recent password update
  if (!needsPasswordUpdate(user)) score += 15
  
  // Phone verified
  if (user.phoneVerified) score += 10
  
  // Security questions set
  if (user.securityQuestions?.length > 0) score += 5
  
  return Math.min(score, maxScore)
}

/**
 * Format security score with level
 */
export const formatSecurityScore = (score) => {
  let level = 'Низкий'
  let color = 'red'
  
  if (score >= 80) {
    level = 'Отличный'
    color = 'green'
  } else if (score >= 60) {
    level = 'Хороший'
    color = 'blue'
  } else if (score >= 40) {
    level = 'Средний'
    color = 'yellow'
  }
  
  return { score, level, color }
}

/**
 * Get user activity status
 */
export const getUserActivityStatus = (user) => {
  if (!user) return 'offline'
  
  if (isUserOnline(user.lastSeen)) return 'online'
  
  const lastSeen = new Date(user.lastSeen)
  const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000)
  
  if (lastSeen > oneHourAgo) return 'away'
  
  return 'offline'
}

/**
 * Debounce function for API calls
 */
export const debounce = (func, wait) => {
  let timeout
  return function executedFunction(...args) {
    const later = () => {
      clearTimeout(timeout)
      func(...args)
    }
    clearTimeout(timeout)
    timeout = setTimeout(later, wait)
  }
}

/**
 * Throttle function for API calls
 */
export const throttle = (func, limit) => {
  let inThrottle
  return function(...args) {
    if (!inThrottle) {
      func.apply(this, args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// ===========================
// AUTH EVENT EMITTER
// ===========================

class AuthEventEmitter {
  constructor() {
    this.events = {}
  }

  on(event, callback) {
    if (!this.events[event]) {
      this.events[event] = []
    }
    this.events[event].push(callback)
  }

  off(event, callback) {
    if (!this.events[event]) return
    this.events[event] = this.events[event].filter(cb => cb !== callback)
  }

  emit(event, data) {
    if (!this.events[event]) return
    this.events[event].forEach(callback => callback(data))
  }
}

export const authEvents = new AuthEventEmitter()

// Emit events on auth changes
const originalLogin = authService.login
authService.login = async function(...args) {
  const result = await originalLogin.apply(this, args)
  if (result.success) {
    authEvents.emit('login', result.user)
  }
  return result
}

const originalLogout = authService.logout
authService.logout = async function() {
  const result = await originalLogout.apply(this)
  authEvents.emit('logout')
  return result
}