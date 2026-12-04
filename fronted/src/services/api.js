import axios from 'axios'

// API Base URL
// VITE_API_BASE_URL already includes the /api prefix; VITE_API_URL is the host.
const API_BASE_URL =
  import.meta.env.VITE_API_BASE_URL ||
  (import.meta.env.VITE_API_URL
    ? `${import.meta.env.VITE_API_URL.replace(/\/$/, '')}/api`
    : 'http://localhost:8000/api')

// AI requests can take longer than the default timeout while the model
// generates a long JSON document (board review, landing copy).
const AI_REQUEST_TIMEOUT = 120000

// AI API (Sber GigaChat)
export const aiAPI = {
  generate: async (payload) => {
    const response = await api.post('/ai/generate', payload, {
      timeout: AI_REQUEST_TIMEOUT,
    })
    return response.data
  },
  getProviders: async () => {
    const response = await api.get('/ai/providers')
    return response.data
  },
  getStats: async () => {
    const response = await api.get('/ai/stats')
    return response.data
  },
  reviewIdea: async (ideaId) => {
    const response = await api.post(`/ai/ideas/${ideaId}/review`, null, {
      timeout: AI_REQUEST_TIMEOUT,
    })
    return response.data
  },
  getReview: async (ideaId) => {
    const response = await api.get(`/ai/ideas/${ideaId}/review`)
    return response.data
  },
  createLanding: async (ideaId, payload = {}) => {
    const response = await api.post(`/ai/ideas/${ideaId}/landing`, payload, {
      timeout: AI_REQUEST_TIMEOUT,
    })
    return response.data
  },
  getLanding: async (ideaId) => {
    const response = await api.get(`/ai/ideas/${ideaId}/landing`)
    return response.data
  },
  getLandingStats: async (ideaId) => {
    const response = await api.get(`/ai/ideas/${ideaId}/landing/stats`)
    return response.data
  },
}

// Create axios instance
const api = axios.create({
  baseURL: API_BASE_URL,
  timeout: 30000,
  headers: {
    'Content-Type': 'application/json',
  },
})

// Request interceptor
api.interceptors.request.use(
  (config) => {
    // Get token from localStorage
    const token = localStorage.getItem('token')
    
    if (token) {
      config.headers.Authorization = `Bearer ${token}`
    }
    
    return config
  },
  (error) => {
    return Promise.reject(error)
  }
)

// Response interceptor
api.interceptors.response.use(
  (response) => {
    return response
  },
  (error) => {
    if (error.response) {
      // Handle specific error codes
      switch (error.response.status) {
        case 401:
          // Unauthorized - clear token, but do not reload on the auth pages
          // (a wrong password should surface as an inline error instead).
          {
            const url = error.config?.url || ''
            const isAuthRequest =
              url.includes('/auth/login') || url.includes('/auth/register')
            localStorage.removeItem('token')
            localStorage.removeItem('refreshToken')
            localStorage.removeItem('user')
            if (!isAuthRequest && window.location.pathname !== '/login') {
              window.location.href = '/login'
            }
          }
          break
        case 403:
          // Forbidden
          console.error('Access forbidden:', error.response.data)
          break
        case 404:
          // Not found
          console.error('Resource not found:', error.response.data)
          break
        case 500:
          // Server error
          console.error('Server error:', error.response.data)
          break
        default:
          console.error('API Error:', error.response.data)
      }
    } else if (error.request) {
      // Request made but no response
      console.error('No response from server:', error.request)
    } else {
      // Error in request setup
      console.error('Request error:', error.message)
    }
    
    return Promise.reject(error)
  }
)

// ===========================
// AUTH API
// ===========================

export const authAPI = {
  // Register new user
  register: async (userData) => {
    const response = await api.post('/auth/register', userData)
    return response.data
  },

  // Login user
  login: async (credentials) => {
    const response = await api.post('/auth/login', credentials)
    return response.data
  },

  // Logout user
  logout: async () => {
    const response = await api.post('/auth/logout')
    return response.data
  },

  // Get current user
  getCurrentUser: async () => {
    const response = await api.get('/auth/me')
    return response.data
  },

  // Update profile
  updateProfile: async (profileData) => {
    const response = await api.put('/auth/me', profileData)
    return response.data
  },

  // Change password
  changePassword: async (passwordData) => {
    const response = await api.put('/auth/password', passwordData)
    return response.data
  },

  // Forgot password
  forgotPassword: async (email) => {
    const response = await api.post('/auth/forgot-password', { email })
    return response.data
  },

  // Reset password
  resetPassword: async (token, newPassword) => {
    const response = await api.post('/auth/reset-password', { token, newPassword })
    return response.data
  },

  // Verify email
  verifyEmail: async (token) => {
    const response = await api.post('/auth/verify-email', { token })
    return response.data
  },

  // Resend verification email
  resendVerification: async () => {
    const response = await api.post('/auth/resend-verification')
    return response.data
  },
}

// ===========================
// PROJECTS API
// ===========================

export const projectsAPI = {
  // Get all projects
  getAll: async (params = {}) => {
    const response = await api.get('/projects', { params })
    return response.data
  },

  // Get project by ID
  getById: async (id) => {
    const response = await api.get(`/projects/${id}`)
    return response.data
  },

  // Create new project
  create: async (projectData) => {
    const response = await api.post('/projects', projectData)
    return response.data
  },

  // Update project
  update: async (id, projectData) => {
    const response = await api.put(`/projects/${id}`, projectData)
    return response.data
  },

  // Delete project
  delete: async (id) => {
    const response = await api.delete(`/projects/${id}`)
    return response.data
  },

  // Get my projects
  getMy: async (params = {}) => {
    const response = await api.get('/projects/my', { params })
    return response.data
  },

  // Get featured projects
  getFeatured: async () => {
    const response = await api.get('/projects/featured')
    return response.data
  },

  // Get trending projects
  getTrending: async () => {
    const response = await api.get('/projects/trending')
    return response.data
  },

  // Search projects
  search: async (query, filters = {}) => {
    const response = await api.get('/projects/search', {
      params: { q: query, ...filters }
    })
    return response.data
  },

  // Like project
  like: async (id) => {
    const response = await api.post(`/projects/${id}/like`)
    return response.data
  },

  // Unlike project
  unlike: async (id) => {
    const response = await api.delete(`/projects/${id}/like`)
    return response.data
  },

  // Add comment
  addComment: async (id, commentData) => {
    const response = await api.post(`/projects/${id}/comments`, commentData)
    return response.data
  },

  // Get comments
  getComments: async (id, params = {}) => {
    const response = await api.get(`/projects/${id}/comments`, { params })
    return response.data
  },

  // Delete comment
  deleteComment: async (projectId, commentId) => {
    const response = await api.delete(`/projects/${projectId}/comments/${commentId}`)
    return response.data
  },

  // Add team member
  addTeamMember: async (id, userId, role) => {
    const response = await api.post(`/projects/${id}/team`, { userId, role })
    return response.data
  },

  // Remove team member
  removeTeamMember: async (id, userId) => {
    const response = await api.delete(`/projects/${id}/team/${userId}`)
    return response.data
  },

  // Update team member role
  updateTeamMemberRole: async (id, userId, role) => {
    const response = await api.put(`/projects/${id}/team/${userId}`, { role })
    return response.data
  },

  // Add milestone
  addMilestone: async (id, milestoneData) => {
    const response = await api.post(`/projects/${id}/milestones`, milestoneData)
    return response.data
  },

  // Update milestone
  updateMilestone: async (projectId, milestoneId, milestoneData) => {
    const response = await api.put(`/projects/${projectId}/milestones/${milestoneId}`, milestoneData)
    return response.data
  },

  // Delete milestone
  deleteMilestone: async (projectId, milestoneId) => {
    const response = await api.delete(`/projects/${projectId}/milestones/${milestoneId}`)
    return response.data
  },

  // Update project status
  updateStatus: async (id, status) => {
    const response = await api.put(`/projects/${id}/status`, { status })
    return response.data
  },

  // Upload project image
  uploadImage: async (id, imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    const response = await api.post(`/projects/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Get project analytics
  getAnalytics: async (id) => {
    const response = await api.get(`/projects/${id}/analytics`)
    return response.data
  },
}

// ===========================
// IDEAS API
// ===========================

export const ideasAPI = {
  // Get all ideas
  getAll: async (params = {}) => {
    const response = await api.get('/ideas', { params })
    return response.data
  },

  // Get idea by ID
  getById: async (id) => {
    const response = await api.get(`/ideas/${id}`)
    return response.data
  },

  // Create new idea
  create: async (ideaData) => {
    const response = await api.post('/ideas', ideaData)
    return response.data
  },

  // Update idea
  update: async (id, ideaData) => {
    const response = await api.put(`/ideas/${id}`, ideaData)
    return response.data
  },

  // Delete idea
  delete: async (id) => {
    const response = await api.delete(`/ideas/${id}`)
    return response.data
  },

  // Get my ideas
  getMy: async (params = {}) => {
    const response = await api.get('/ideas/user/my-ideas', { params })
    return response.data
  },

  // Get trending ideas
  getTrending: async () => {
    const response = await api.get('/ideas/trending')
    return response.data
  },

  // Search ideas
  search: async (query, filters = {}) => {
    const response = await api.get('/ideas/search', {
      params: { q: query, ...filters }
    })
    return response.data
  },

  // Vote for idea
  vote: async (id, voteType) => {
    const response = await api.post(`/ideas/${id}/vote`, { vote_type: voteType })
    return response.data
  },

  // Remove vote
  removeVote: async (id) => {
    const response = await api.delete(`/ideas/${id}/vote`)
    return response.data
  },

  // Add comment
  addComment: async (id, commentData) => {
    const response = await api.post(`/ideas/${id}/comments`, commentData)
    return response.data
  },

  // Get comments
  getComments: async (id, params = {}) => {
    const response = await api.get(`/ideas/${id}/comments`, { params })
    return response.data
  },

  // Delete comment
  deleteComment: async (ideaId, commentId) => {
    const response = await api.delete(`/ideas/${ideaId}/comments/${commentId}`)
    return response.data
  },

  // Convert to project
  convertToProject: async (id, projectData) => {
    const response = await api.post(`/ideas/${id}/convert`, projectData)
    return response.data
  },

  // Update status
  updateStatus: async (id, status) => {
    const response = await api.put(`/ideas/${id}/status`, { status })
    return response.data
  },

  // Upload image
  uploadImage: async (id, imageFile) => {
    const formData = new FormData()
    formData.append('image', imageFile)
    const response = await api.post(`/ideas/${id}/image`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

// ===========================
// TEAMS API
// ===========================

export const teamsAPI = {
  // Get all teams
  getAll: async (params = {}) => {
    const response = await api.get('/teams', { params })
    return response.data
  },

  // Get team by ID
  getById: async (id) => {
    const response = await api.get(`/teams/${id}`)
    return response.data
  },

  // Create new team
  create: async (teamData) => {
    const response = await api.post('/teams', teamData)
    return response.data
  },

  // Update team
  update: async (id, teamData) => {
    const response = await api.put(`/teams/${id}`, teamData)
    return response.data
  },

  // Delete team
  delete: async (id) => {
    const response = await api.delete(`/teams/${id}`)
    return response.data
  },

  // Get my teams
  getMy: async (params = {}) => {
    const response = await api.get('/teams/my', { params })
    return response.data
  },

  // Search teams
  search: async (query, filters = {}) => {
    const response = await api.get('/teams/search', {
      params: { q: query, ...filters }
    })
    return response.data
  },

  // Join team
  join: async (id) => {
    const response = await api.post(`/teams/${id}/join`)
    return response.data
  },

  // Leave team
  leave: async (id) => {
    const response = await api.post(`/teams/${id}/leave`)
    return response.data
  },

  // Add member
  addMember: async (id, userId, role, email) => {
    const response = await api.post(`/teams/${id}/members`, {
      user_id: userId ?? null,
      email: email ?? null,
      role,
    })
    return response.data
  },

  // Get members
  getMembers: async (id) => {
    const response = await api.get(`/teams/${id}/members`)
    return response.data
  },

  // Remove member
  removeMember: async (id, userId) => {
    const response = await api.delete(`/teams/${id}/members/${userId}`)
    return response.data
  },

  // Update member role
  updateMemberRole: async (id, userId, role) => {
    const response = await api.put(`/teams/${id}/members/${userId}`, { role })
    return response.data
  },

  // Get team projects
  getProjects: async (id, params = {}) => {
    const response = await api.get(`/teams/${id}/projects`, { params })
    return response.data
  },

  // Follow team
  follow: async (id) => {
    const response = await api.post(`/teams/${id}/follow`)
    return response.data
  },

  // Unfollow team
  unfollow: async (id) => {
    const response = await api.delete(`/teams/${id}/follow`)
    return response.data
  },

  // Upload team avatar
  uploadAvatar: async (id, avatarFile) => {
    const formData = new FormData()
    formData.append('avatar', avatarFile)
    const response = await api.post(`/teams/${id}/avatar`, formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Get team analytics
  getAnalytics: async (id) => {
    const response = await api.get(`/teams/${id}/analytics`)
    return response.data
  },
}

// ===========================
// USERS API
// ===========================

export const usersAPI = {
  // Get all users
  getAll: async (params = {}) => {
    const response = await api.get('/users', { params })
    return response.data
  },

  // Get user by ID
  getById: async (id) => {
    const response = await api.get(`/users/${id}`)
    return response.data
  },

  // Search users
  search: async (query, filters = {}) => {
    const response = await api.get('/users/search', {
      params: { q: query, ...filters }
    })
    return response.data
  },

  // Follow user
  follow: async (id) => {
    const response = await api.post(`/users/${id}/follow`)
    return response.data
  },

  // Unfollow user
  unfollow: async (id) => {
    const response = await api.delete(`/users/${id}/follow`)
    return response.data
  },

  // Get user followers
  getFollowers: async (id, params = {}) => {
    const response = await api.get(`/users/${id}/followers`, { params })
    return response.data
  },

  // Get user following
  getFollowing: async (id, params = {}) => {
    const response = await api.get(`/users/${id}/following`, { params })
    return response.data
  },

  // Get user projects
  getProjects: async (id, params = {}) => {
    const response = await api.get(`/users/${id}/projects`, { params })
    return response.data
  },

  // Get user ideas
  getIdeas: async (id, params = {}) => {
    const response = await api.get(`/users/${id}/ideas`, { params })
    return response.data
  },

  // Get user teams
  getTeams: async (id, params = {}) => {
    const response = await api.get(`/users/${id}/teams`, { params })
    return response.data
  },

  // Get user activity
  getActivity: async (id, params = {}) => {
    const response = await api.get(`/users/${id}/activity`, { params })
    return response.data
  },

  // Upload avatar
  uploadAvatar: async (avatarFile) => {
    const formData = new FormData()
    formData.append('avatar', avatarFile)
    const response = await api.post('/users/avatar', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Update settings
  updateSettings: async (settings) => {
    const response = await api.put('/users/settings', settings)
    return response.data
  },

  // Get user stats
  getStats: async (id) => {
    const response = await api.get(`/users/${id}/stats`)
    return response.data
  },
}

// ===========================
// NOTIFICATIONS API
// ===========================

export const notificationsAPI = {
  // Get all notifications
  getAll: async (params = {}) => {
    const response = await api.get('/notifications', { params })
    return response.data
  },

  // Get unread count
  getUnreadCount: async () => {
    const response = await api.get('/notifications/unread-count')
    return response.data
  },

  // Mark as read
  markAsRead: async (id) => {
    const response = await api.put(`/notifications/${id}/read`)
    return response.data
  },

  // Mark all as read
  markAllAsRead: async () => {
    const response = await api.put('/notifications/read-all')
    return response.data
  },

  // Delete notification
  delete: async (id) => {
    const response = await api.delete(`/notifications/${id}`)
    return response.data
  },

  // Delete all notifications
  deleteAll: async () => {
    const response = await api.delete('/notifications')
    return response.data
  },

  // Update settings
  updateSettings: async (settings) => {
    const response = await api.put('/notifications/settings', settings)
    return response.data
  },

  // Get settings
  getSettings: async () => {
    const response = await api.get('/notifications/settings')
    return response.data
  },
}

// ===========================
// MESSAGES API
// ===========================

export const messagesAPI = {
  // Get conversations
  getConversations: async (params = {}) => {
    const response = await api.get('/messages/conversations', { params })
    return response.data
  },

  // Get conversation by ID
  getConversation: async (id, params = {}) => {
    const response = await api.get(`/messages/conversations/${id}`, { params })
    return response.data
  },

  // Send message
  send: async (recipientId, messageData) => {
    const response = await api.post('/messages', {
      recipientId,
      ...messageData
    })
    return response.data
  },

  // Delete message
  delete: async (id) => {
    const response = await api.delete(`/messages/${id}`)
    return response.data
  },

  // Mark as read
  markAsRead: async (conversationId) => {
    const response = await api.put(`/messages/conversations/${conversationId}/read`)
    return response.data
  },

  // Search messages
  search: async (query, params = {}) => {
    const response = await api.get('/messages/search', {
      params: { q: query, ...params }
    })
    return response.data
  },

  // Get unread count
  getUnreadCount: async () => {
    const response = await api.get('/messages/unread-count')
    return response.data
  },

  // Upload attachment
  uploadAttachment: async (file) => {
    const formData = new FormData()
    formData.append('attachment', file)
    const response = await api.post('/messages/attachment', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },
}

// ===========================
// ANALYTICS API
// ===========================

export const analyticsAPI = {
  // Get dashboard analytics
  getDashboard: async (timeRange = '7d') => {
    const response = await api.get('/analytics/dashboard', {
      params: { timeRange }
    })
    return response.data
  },

  // Get project analytics
  getProjectAnalytics: async (projectId, timeRange = '7d') => {
    const response = await api.get(`/analytics/project/${projectId}`, {
      params: { timeRange }
    })
    return response.data
  },

  // Get user analytics
  getUserAnalytics: async (userId, timeRange = '7d') => {
    const response = await api.get(`/analytics/user/${userId}`, {
      params: { timeRange }
    })
    return response.data
  },

  // Get team analytics
  getTeamAnalytics: async (teamId, timeRange = '7d') => {
    const response = await api.get(`/analytics/team/${teamId}`, {
      params: { timeRange }
    })
    return response.data
  },

  // Get platform stats (admin only)
  getPlatformStats: async () => {
    const response = await api.get('/analytics/admin/overview')
    return response.data
  },

  // Export analytics
  exportAnalytics: async (type, id, format = 'csv') => {
    const response = await api.get(`/analytics/export/${type}/${id}`, {
      params: { format },
      responseType: 'blob'
    })
    return response.data
  },
}

// ===========================
// SEARCH API
// ===========================

export const searchAPI = {
  // Global search
  global: async (query, filters = {}) => {
    const response = await api.get('/search', {
      params: { q: query, ...filters }
    })
    return response.data
  },

  // Get search suggestions
  suggestions: async (query, type = 'all') => {
    const response = await api.get('/search/suggestions', {
      params: { q: query, type }
    })
    return response.data
  },

  // Get trending searches
  trending: async () => {
    const response = await api.get('/search/trending')
    return response.data
  },
}
// ===========================
// TAGS API
// ===========================

export const tagsAPI = {
  // Get all tags
  getAll: async (params = {}) => {
    const response = await api.get('/tags', { params })
    return response.data
  },

  // Get popular tags
  getPopular: async (limit = 20) => {
    const response = await api.get('/tags/popular', { params: { limit } })
    return response.data
  },

  // Get trending tags
  getTrending: async (limit = 10) => {
    const response = await api.get('/tags/trending', { params: { limit } })
    return response.data
  },

  // Search tags
  search: async (query) => {
    const response = await api.get('/tags/search', { params: { q: query } })
    return response.data
  },

  // Get tag by name
  getByName: async (name) => {
    const response = await api.get(`/tags/${name}`)
    return response.data
  },

  // Follow tag
  follow: async (tagId) => {
    const response = await api.post(`/tags/${tagId}/follow`)
    return response.data
  },

  // Unfollow tag
  unfollow: async (tagId) => {
    const response = await api.delete(`/tags/${tagId}/follow`)
    return response.data
  },
}

// ===========================
// CATEGORIES API
// ===========================

export const categoriesAPI = {
  // Get all categories
  getAll: async () => {
    const response = await api.get('/categories')
    return response.data
  },

  // Get category by ID
  getById: async (id) => {
    const response = await api.get(`/categories/${id}`)
    return response.data
  },

  // Get category projects
  getProjects: async (id, params = {}) => {
    const response = await api.get(`/categories/${id}/projects`, { params })
    return response.data
  },

  // Get category ideas
  getIdeas: async (id, params = {}) => {
    const response = await api.get(`/categories/${id}/ideas`, { params })
    return response.data
  },

  // Follow category
  follow: async (id) => {
    const response = await api.post(`/categories/${id}/follow`)
    return response.data
  },

  // Unfollow category
  unfollow: async (id) => {
    const response = await api.delete(`/categories/${id}/follow`)
    return response.data
  },
}

// ===========================
// COMMENTS API
// ===========================

export const commentsAPI = {
  // Get comment by ID
  getById: async (id) => {
    const response = await api.get(`/comments/${id}`)
    return response.data
  },

  // Update comment
  update: async (id, content) => {
    const response = await api.put(`/comments/${id}`, { content })
    return response.data
  },

  // Delete comment
  delete: async (id) => {
    const response = await api.delete(`/comments/${id}`)
    return response.data
  },

  // Like comment
  like: async (id) => {
    const response = await api.post(`/comments/${id}/like`)
    return response.data
  },

  // Unlike comment
  unlike: async (id) => {
    const response = await api.delete(`/comments/${id}/like`)
    return response.data
  },

  // Reply to comment
  reply: async (id, replyData) => {
    const response = await api.post(`/comments/${id}/replies`, replyData)
    return response.data
  },

  // Get replies
  getReplies: async (id, params = {}) => {
    const response = await api.get(`/comments/${id}/replies`, { params })
    return response.data
  },

  // Report comment
  report: async (id, reason) => {
    const response = await api.post(`/comments/${id}/report`, { reason })
    return response.data
  },
}

// ===========================
// ACHIEVEMENTS API
// ===========================

export const achievementsAPI = {
  // Get all achievements
  getAll: async () => {
    const response = await api.get('/achievements')
    return response.data
  },

  // Get user achievements
  getUserAchievements: async (userId) => {
    const response = await api.get(`/achievements/users/${userId}`)
    return response.data
  },

  // Get my achievements
  getMy: async () => {
    const response = await api.get('/achievements/my')
    return response.data
  },

  // Claim achievement
  claim: async (achievementId) => {
    const response = await api.post(`/achievements/${achievementId}/claim`)
    return response.data
  },
}

// ===========================
// SKILLS API
// ===========================

export const skillsAPI = {
  // Get all skills
  getAll: async () => {
    const response = await api.get('/skills')
    return response.data
  },

  // Search skills
  search: async (query) => {
    const response = await api.get('/skills/search', { params: { q: query } })
    return response.data
  },

  // Get popular skills
  getPopular: async (limit = 20) => {
    const response = await api.get('/skills/popular', { params: { limit } })
    return response.data
  },

  // Get skill by ID
  getById: async (id) => {
    const response = await api.get(`/skills/${id}`)
    return response.data
  },

  // Add skill to user
  addToProfile: async (skillId, level) => {
    const response = await api.post('/skills/profile', { skillId, level })
    return response.data
  },

  // Remove skill from user
  removeFromProfile: async (skillId) => {
    const response = await api.delete(`/skills/profile/${skillId}`)
    return response.data
  },

  // Update skill level
  updateLevel: async (skillId, level) => {
    const response = await api.put(`/skills/profile/${skillId}`, { level })
    return response.data
  },

  // Endorse skill
  endorse: async (userId, skillId) => {
    const response = await api.post(`/skills/${skillId}/endorse/${userId}`)
    return response.data
  },
}

// ===========================
// ADMIN API
// ===========================

export const adminAPI = {
  // Get dashboard stats
  getDashboard: async () => {
    const response = await api.get('/admin/dashboard')
    return response.data
  },

  // Get all users (admin)
  getUsers: async (params = {}) => {
    const response = await api.get('/admin/users', { params })
    return response.data
  },

  // Update user role
  updateUserRole: async (userId, role) => {
    const response = await api.put(`/admin/users/${userId}/role`, { role })
    return response.data
  },

  // Ban user
  banUser: async (userId, reason, duration) => {
    const response = await api.post(`/admin/users/${userId}/ban`, { reason, duration })
    return response.data
  },

  // Unban user
  unbanUser: async (userId) => {
    const response = await api.post(`/admin/users/${userId}/unban`)
    return response.data
  },

  // Get all projects (admin)
  getProjects: async (params = {}) => {
    const response = await api.get('/admin/projects', { params })
    return response.data
  },

  // Feature project
  featureProject: async (projectId) => {
    const response = await api.post(`/admin/projects/${projectId}/feature`)
    return response.data
  },

  // Unfeature project
  unfeatureProject: async (projectId) => {
    const response = await api.delete(`/admin/projects/${projectId}/feature`)
    return response.data
  },

  // Delete project (admin)
  deleteProject: async (projectId, reason) => {
    const response = await api.delete(`/admin/projects/${projectId}`, {
      data: { reason }
    })
    return response.data
  },

  // Get all ideas (admin)
  getIdeas: async (params = {}) => {
    const response = await api.get('/admin/ideas', { params })
    return response.data
  },

  // Approve idea
  approveIdea: async (ideaId) => {
    const response = await api.post(`/admin/ideas/${ideaId}/approve`)
    return response.data
  },

  // Reject idea
  rejectIdea: async (ideaId, reason) => {
    const response = await api.post(`/admin/ideas/${ideaId}/reject`, { reason })
    return response.data
  },

  // Get reports
  getReports: async (params = {}) => {
    const response = await api.get('/admin/reports', { params })
    return response.data
  },

  // Resolve report
  resolveReport: async (reportId, action) => {
    const response = await api.put(`/admin/reports/${reportId}`, { action })
    return response.data
  },

  // Get system logs
  getLogs: async (params = {}) => {
    const response = await api.get('/admin/logs', { params })
    return response.data
  },

  // Update site settings
  updateSettings: async (settings) => {
    const response = await api.put('/admin/settings', settings)
    return response.data
  },

  // Get site settings
  getSettings: async () => {
    const response = await api.get('/admin/settings')
    return response.data
  },

  // Create announcement
  createAnnouncement: async (announcementData) => {
    const response = await api.post('/admin/announcements', announcementData)
    return response.data
  },

  // Delete announcement
  deleteAnnouncement: async (announcementId) => {
    const response = await api.delete(`/admin/announcements/${announcementId}`)
    return response.data
  },

  // Get analytics
  getAnalytics: async (timeRange = '30d') => {
    const response = await api.get('/admin/analytics', { params: { timeRange } })
    return response.data
  },

  // Export data
  exportData: async (type, format = 'csv') => {
    const response = await api.get(`/admin/export/${type}`, {
      params: { format },
      responseType: 'blob'
    })
    return response.data
  },
}

// ===========================
// COLLABORATION API
// ===========================

export const collaborationAPI = {
  // Send collaboration request
  sendRequest: async (projectId, message) => {
    const response = await api.post(`/collaboration/requests`, {
      projectId,
      message
    })
    return response.data
  },

  // Get my collaboration requests
  getMyRequests: async (params = {}) => {
    const response = await api.get('/collaboration/requests/my', { params })
    return response.data
  },

  // Get received requests
  getReceivedRequests: async (params = {}) => {
    const response = await api.get('/collaboration/requests/received', { params })
    return response.data
  },

  // Accept request
  acceptRequest: async (requestId) => {
    const response = await api.post(`/collaboration/requests/${requestId}/accept`)
    return response.data
  },

  // Reject request
  rejectRequest: async (requestId, reason) => {
    const response = await api.post(`/collaboration/requests/${requestId}/reject`, { reason })
    return response.data
  },

  // Cancel request
  cancelRequest: async (requestId) => {
    const response = await api.delete(`/collaboration/requests/${requestId}`)
    return response.data
  },
}

// ===========================
// FILE UPLOAD API
// ===========================

export const uploadAPI = {
  // Upload single file
  uploadFile: async (file, type = 'general') => {
    const formData = new FormData()
    formData.append('file', file)
    formData.append('type', type)
    
    const response = await api.post('/upload', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
      onUploadProgress: (progressEvent) => {
        const percentCompleted = Math.round(
          (progressEvent.loaded * 100) / progressEvent.total
        )
        console.log(`Upload Progress: ${percentCompleted}%`)
      },
    })
    return response.data
  },

  // Upload multiple files
  uploadFiles: async (files, type = 'general') => {
    const formData = new FormData()
    files.forEach((file) => {
      formData.append('files', file)
    })
    formData.append('type', type)
    
    const response = await api.post('/upload/multiple', formData, {
      headers: {
        'Content-Type': 'multipart/form-data',
      },
    })
    return response.data
  },

  // Delete file
  deleteFile: async (fileId) => {
    const response = await api.delete(`/upload/${fileId}`)
    return response.data
  },

  // Get file info
  getFileInfo: async (fileId) => {
    const response = await api.get(`/upload/${fileId}`)
    return response.data
  },
}

// ===========================
// BOOKMARKS API
// ===========================

export const bookmarksAPI = {
  // Get all bookmarks
  getAll: async (params = {}) => {
    const response = await api.get('/bookmarks', { params })
    return response.data
  },

  // Add bookmark
  add: async (type, itemId, collectionId = null) => {
    const response = await api.post('/bookmarks', {
      type,
      itemId,
      collectionId
    })
    return response.data
  },

  // Remove bookmark
  remove: async (bookmarkId) => {
    const response = await api.delete(`/bookmarks/${bookmarkId}`)
    return response.data
  },

  // Create collection
  createCollection: async (name, description) => {
    const response = await api.post('/bookmarks/collections', {
      name,
      description
    })
    return response.data
  },

  // Get collections
  getCollections: async () => {
    const response = await api.get('/bookmarks/collections')
    return response.data
  },

  // Update collection
  updateCollection: async (collectionId, data) => {
    const response = await api.put(`/bookmarks/collections/${collectionId}`, data)
    return response.data
  },

  // Delete collection
  deleteCollection: async (collectionId) => {
    const response = await api.delete(`/bookmarks/collections/${collectionId}`)
    return response.data
  },

  // Check if bookmarked
  isBookmarked: async (type, itemId) => {
    const response = await api.get('/bookmarks/check', {
      params: { type, itemId }
    })
    return response.data
  },
}

// ===========================
// REPORTS API
// ===========================

export const reportsAPI = {
  // Report content
  report: async (type, itemId, reason, description) => {
    const response = await api.post('/reports', {
      type,
      itemId,
      reason,
      description
    })
    return response.data
  },

  // Get my reports
  getMy: async (params = {}) => {
    const response = await api.get('/reports/my', { params })
    return response.data
  },

  // Get report by ID
  getById: async (reportId) => {
    const response = await api.get(`/reports/${reportId}`)
    return response.data
  },

  // Cancel report
  cancel: async (reportId) => {
    const response = await api.delete(`/reports/${reportId}`)
    return response.data
  },
}

// ===========================
// FEED API
// ===========================

export const feedAPI = {
  // Get personalized feed
  getFeed: async (params = {}) => {
    const response = await api.get('/feed', { params })
    return response.data
  },

  // Get trending feed
  getTrending: async (params = {}) => {
    const response = await api.get('/feed/trending', { params })
    return response.data
  },

  // Get following feed
  getFollowing: async (params = {}) => {
    const response = await api.get('/feed/following', { params })
    return response.data
  },

  // Get discover feed
  getDiscover: async (params = {}) => {
    const response = await api.get('/feed/discover', { params })
    return response.data
  },

  // Refresh feed
  refresh: async () => {
    const response = await api.post('/feed/refresh')
    return response.data
  },
}

// ===========================
// EVENTS API
// ===========================

export const eventsAPI = {
  // Get all events
  getAll: async (params = {}) => {
    const response = await api.get('/events', { params })
    return response.data
  },

  // Get event by ID
  getById: async (id) => {
    const response = await api.get(`/events/${id}`)
    return response.data
  },

  // Create event
  create: async (eventData) => {
    const response = await api.post('/events', eventData)
    return response.data
  },

  // Update event
  update: async (id, eventData) => {
    const response = await api.put(`/events/${id}`, eventData)
    return response.data
  },

  // Delete event
  delete: async (id) => {
    const response = await api.delete(`/events/${id}`)
    return response.data
  },

  // RSVP to event
  rsvp: async (id, status) => {
    const response = await api.post(`/events/${id}/rsvp`, { status })
    return response.data
  },

  // Get attendees
  getAttendees: async (id, params = {}) => {
    const response = await api.get(`/events/${id}/attendees`, { params })
    return response.data
  },

  // Get upcoming events
  getUpcoming: async (params = {}) => {
    const response = await api.get('/events/upcoming', { params })
    return response.data
  },

  // Get past events
  getPast: async (params = {}) => {
    const response = await api.get('/events/past', { params })
    return response.data
  },
}

// ===========================
// WEBHOOKS API
// ===========================

export const webhooksAPI = {
  // Get all webhooks
  getAll: async () => {
    const response = await api.get('/webhooks')
    return response.data
  },

  // Create webhook
  create: async (webhookData) => {
    const response = await api.post('/webhooks', webhookData)
    return response.data
  },

  // Update webhook
  update: async (id, webhookData) => {
    const response = await api.put(`/webhooks/${id}`, webhookData)
    return response.data
  },

  // Delete webhook
  delete: async (id) => {
    const response = await api.delete(`/webhooks/${id}`)
    return response.data
  },

  // Test webhook
  test: async (id) => {
    const response = await api.post(`/webhooks/${id}/test`)
    return response.data
  },

  // Get webhook logs
  getLogs: async (id, params = {}) => {
    const response = await api.get(`/webhooks/${id}/logs`, { params })
    return response.data
  },
}

// ===========================
// INTEGRATIONS API
// ===========================

export const integrationsAPI = {
  // Get available integrations
  getAvailable: async () => {
    const response = await api.get('/integrations/available')
    return response.data
  },

  // Get user integrations
  getMy: async () => {
    const response = await api.get('/integrations/my')
    return response.data
  },

  // Connect integration
  connect: async (provider, credentials) => {
    const response = await api.post('/integrations/connect', {
      provider,
      credentials
    })
    return response.data
  },

  // Disconnect integration
  disconnect: async (integrationId) => {
    const response = await api.delete(`/integrations/${integrationId}`)
    return response.data
  },

  // Sync integration
  sync: async (integrationId) => {
    const response = await api.post(`/integrations/${integrationId}/sync`)
    return response.data
  },

  // Get integration settings
  getSettings: async (integrationId) => {
    const response = await api.get(`/integrations/${integrationId}/settings`)
    return response.data
  },

  // Update integration settings
  updateSettings: async (integrationId, settings) => {
    const response = await api.put(`/integrations/${integrationId}/settings`, settings)
    return response.data
  },
}

// ===========================
// EXPORT DEFAULT API INSTANCE
// ===========================

export default api

// ===========================
// PUBLIC VALIDATION API
// ===========================

export const validationAPI = {
  getPage: async (slug) => {
    const response = await api.get(`/validate/${slug}`)
    return response.data
  },
  submitResponse: async (slug, payload) => {
    const response = await api.post(`/validate/${slug}/responses`, payload)
    return response.data
  },
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

export const setAuthToken = (token) => {
  if (token) {
    api.defaults.headers.common['Authorization'] = `Bearer ${token}`
    localStorage.setItem('token', token)
  } else {
    delete api.defaults.headers.common['Authorization']
    localStorage.removeItem('token')
  }
}

export const getAuthToken = () => {
  return localStorage.getItem('token')
}

export const clearAuth = () => {
  localStorage.removeItem('token')
  localStorage.removeItem('user')
  delete api.defaults.headers.common['Authorization']
}

// Initialize auth token on load
const token = getAuthToken()
if (token) {
  setAuthToken(token)
}

// ===========================
// ERROR HANDLER
// ===========================

export const handleAPIError = (error) => {
  if (error.response) {
    // Server responded with error
    const { status, data } = error.response
    return {
      status,
      message: data.message || data.error || 'Произошла ошибка',
      errors: data.errors || null
    }
  } else if (error.request) {
    // No response received
    return {
      status: 0,
      message: 'Нет ответа от сервера. Проверьте подключение к интернету.',
      errors: null
    }
  } else {
    // Error in request setup
    return {
      status: -1,
      message: error.message || 'Произошла ошибка при выполнении запроса',
      errors: null
    }
  }
}