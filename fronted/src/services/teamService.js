import api, { handleAPIError } from './api'
import { teamsAPI } from './api'

// ===========================
// TEAM SERVICE CLASS
// ===========================

class TeamService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5 minutes
  }

  // ===========================
  // GET TEAMS
  // ===========================

  async getAllTeams(params = {}) {
    try {
      const cacheKey = `teams_${JSON.stringify(params)}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          teams: cached.data,
          total: cached.total,
          cached: true
        }
      }

      const response = await teamsAPI.getAll(params)

      this.setCache(cacheKey, {
        data: response.teams,
        total: response.total
      })

      return {
        success: true,
        teams: response.teams,
        total: response.total,
        pagination: response.pagination
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamById(id) {
    try {
      const cacheKey = `team_${id}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          team: cached,
          cached: true
        }
      }

      const response = await teamsAPI.getById(id)
      const team = response.team

      this.setCache(cacheKey, team)

      return {
        success: true,
        team
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getMyTeams(params = {}) {
    try {
      const response = await teamsAPI.getMy(params)

      return {
        success: true,
        teams: response.teams,
        total: response.total,
        pagination: response.pagination
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamsByProject(projectId, params = {}) {
    try {
      const response = await api.get(`/projects/${projectId}/teams`, { params })

      return {
        success: true,
        teams: response.data.teams,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getFeaturedTeams(limit = 10) {
    try {
      const cacheKey = `featured_teams_${limit}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          teams: cached,
          cached: true
        }
      }

      const response = await api.get('/teams/featured', { 
        params: { limit } 
      })

      this.setCache(cacheKey, response.data.teams)

      return {
        success: true,
        teams: response.data.teams
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getPopularTeams(limit = 10) {
    try {
      const response = await teamsAPI.getAll({
        sort: 'members',
        order: 'desc',
        limit
      })

      return {
        success: true,
        teams: response.teams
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
  // CREATE / UPDATE / DELETE
  // ===========================

  async createTeam(teamData) {
    try {
      // Validate team data
      const validation = this.validateTeamData(teamData)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await teamsAPI.create(teamData)

      // Clear cache
      this.clearCache()

      return {
        success: true,
        team: response.team,
        message: 'Команда успешно создана!'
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

  async updateTeam(id, teamData) {
    try {
      // Validate team data
      const validation = this.validateTeamData(teamData, true)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await teamsAPI.update(id, teamData)

      // Clear cache for this team
      this.removeFromCache(`team_${id}`)
      this.clearCache()

      return {
        success: true,
        team: response.team,
        message: 'Команда успешно обновлена!'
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

  async deleteTeam(id) {
    try {
      await teamsAPI.delete(id)

      // Clear cache
      this.removeFromCache(`team_${id}`)
      this.clearCache()

      return {
        success: true,
        message: 'Команда успешно удалена'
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
  // MEMBERS MANAGEMENT
  // ===========================

  async getTeamMembers(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/members`, { params })

      return {
        success: true,
        members: response.data.members,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async addMember(teamId, userId, role = 'member') {
    try {
      const response = await api.post(`/teams/${teamId}/members`, {
        userId,
        role
      })

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        member: response.data.member,
        message: 'Участник добавлен в команду'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async removeMember(teamId, userId) {
    try {
      await api.delete(`/teams/${teamId}/members/${userId}`)

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        message: 'Участник удален из команды'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateMemberRole(teamId, userId, role) {
    try {
      const response = await api.patch(`/teams/${teamId}/members/${userId}`, {
        role
      })

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        member: response.data.member,
        message: 'Роль участника обновлена'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async transferOwnership(teamId, newOwnerId) {
    try {
      const response = await api.post(`/teams/${teamId}/transfer-ownership`, {
        newOwnerId
      })

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        team: response.data.team,
        message: 'Владение командой передано'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async leaveTeam(teamId) {
    try {
      await api.post(`/teams/${teamId}/leave`)

      // Clear cache
      this.removeFromCache(`team_${teamId}`)
      this.clearCache()

      return {
        success: true,
        message: 'Вы покинули команду'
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
  // INVITATIONS
  // ===========================

  async inviteMembers(teamId, invitations) {
    try {
      const response = await api.post(`/teams/${teamId}/invites`, {
        invitations
      })

      return {
        success: true,
        invites: response.data.invites,
        message: `Отправлено приглашений: ${invitations.length}`
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamInvites(teamId) {
    try {
      const response = await api.get(`/teams/${teamId}/invites`)

      return {
        success: true,
        invites: response.data.invites
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getMyInvites() {
    try {
      const response = await api.get('/teams/invites/my')

      return {
        success: true,
        invites: response.data.invites
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async acceptInvite(inviteId) {
    try {
      const response = await api.post(`/teams/invites/${inviteId}/accept`)

      // Clear cache
      this.clearCache()

      return {
        success: true,
        team: response.data.team,
        message: 'Приглашение принято'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async declineInvite(inviteId) {
    try {
      await api.post(`/teams/invites/${inviteId}/decline`)

      return {
        success: true,
        message: 'Приглашение отклонено'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async cancelInvite(teamId, inviteId) {
    try {
      await api.delete(`/teams/${teamId}/invites/${inviteId}`)

      return {
        success: true,
        message: 'Приглашение отменено'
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
  // JOIN REQUESTS
  // ===========================

  async requestToJoin(teamId, message = '') {
    try {
      const response = await api.post(`/teams/${teamId}/join-requests`, {
        message
      })

      return {
        success: true,
        request: response.data.request,
        message: 'Запрос на вступление отправлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getJoinRequests(teamId) {
    try {
      const response = await api.get(`/teams/${teamId}/join-requests`)

      return {
        success: true,
        requests: response.data.requests
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async approveJoinRequest(teamId, requestId) {
    try {
      const response = await api.post(
        `/teams/${teamId}/join-requests/${requestId}/approve`
      )

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        member: response.data.member,
        message: 'Запрос одобрен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async rejectJoinRequest(teamId, requestId, reason = '') {
    try {
      await api.post(
        `/teams/${teamId}/join-requests/${requestId}/reject`,
        { reason }
      )

      return {
        success: true,
        message: 'Запрос отклонен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async cancelJoinRequest(teamId) {
    try {
      await api.delete(`/teams/${teamId}/join-requests/my`)

      return {
        success: true,
        message: 'Запрос отменен'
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
  // TEAM PROJECTS
  // ===========================

  async getTeamProjects(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/projects`, { params })

      return {
        success: true,
        projects: response.data.projects,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async assignProjectToTeam(teamId, projectId) {
    try {
      const response = await api.post(`/teams/${teamId}/projects`, {
        projectId
      })

      return {
        success: true,
        project: response.data.project,
        message: 'Проект назначен команде'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async removeProjectFromTeam(teamId, projectId) {
    try {
      await api.delete(`/teams/${teamId}/projects/${projectId}`)

      return {
        success: true,
        message: 'Проект удален из команды'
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
  // TEAM SETTINGS
  // ===========================

  async updateTeamSettings(teamId, settings) {
    try {
      const response = await api.patch(`/teams/${teamId}/settings`, settings)

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        settings: response.data.settings,
        message: 'Настройки обновлены'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamSettings(teamId) {
    try {
      const response = await api.get(`/teams/${teamId}/settings`)

      return {
        success: true,
        settings: response.data.settings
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
  // TEAM ROLES & PERMISSIONS
  // ===========================

  async getTeamRoles(teamId) {
    try {
      const response = await api.get(`/teams/${teamId}/roles`)

      return {
        success: true,
        roles: response.data.roles
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async createTeamRole(teamId, roleData) {
    try {
      const response = await api.post(`/teams/${teamId}/roles`, roleData)

      return {
        success: true,
        role: response.data.role,
        message: 'Роль создана'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateTeamRole(teamId, roleId, roleData) {
    try {
      const response = await api.patch(
        `/teams/${teamId}/roles/${roleId}`,
        roleData
      )

      return {
        success: true,
        role: response.data.role,
        message: 'Роль обновлена'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamRole(teamId, roleId) {
    try {
      await api.delete(`/teams/${teamId}/roles/${roleId}`)

      return {
        success: true,
        message: 'Роль удалена'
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
  // TEAM STATISTICS
  // ===========================

  async getTeamStats(teamId) {
    try {
      const response = await api.get(`/teams/${teamId}/stats`)

      return {
        success: true,
        stats: response.data.stats
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamActivity(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/activity`, { params })

      return {
        success: true,
        activities: response.data.activities,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamAnalytics(teamId, period = '30d') {
    try {
      const response = await api.get(`/teams/${teamId}/analytics`, {
        params: { period }
      })

      return {
        success: true,
        analytics: response.data.analytics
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
  // SEARCH & FILTER
  // ===========================

  async searchTeams(query, filters = {}) {
    try {
      if (!query || query.trim().length < 2) {
        return {
          success: false,
          error: 'Запрос должен содержать минимум 2 символа'
        }
      }

      const response = await api.get('/teams/search', {
        params: { q: query, ...filters }
      })

      return {
        success: true,
        teams: response.data.teams,
        total: response.data.total,
        query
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
  // TEAM AVATAR
  // ===========================

  async uploadTeamAvatar(teamId, imageFile) {
    try {
      const formData = new FormData()
      formData.append('avatar', imageFile)

      const response = await api.post(`/teams/${teamId}/avatar`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        avatarUrl: response.data.avatarUrl,
        message: 'Аватар команды обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamAvatar(teamId) {
    try {
      await api.delete(`/teams/${teamId}/avatar`)

      // Clear cache
      this.removeFromCache(`team_${teamId}`)

      return {
        success: true,
        message: 'Аватар команды удален'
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
  // VALIDATION
    // ===========================

  validateTeamData(teamData, isUpdate = false) {
    const errors = []

    // Name validation
    if (!isUpdate || teamData.name !== undefined) {
      if (!teamData.name || teamData.name.trim().length === 0) {
        errors.push('Название команды обязательно')
      } else if (teamData.name.length < 3) {
        errors.push('Название должно содержать минимум 3 символа')
      } else if (teamData.name.length > 100) {
        errors.push('Название не должно превышать 100 символов')
      }
    }

    // Description validation
    if (teamData.description !== undefined) {
      if (teamData.description && teamData.description.length > 1000) {
        errors.push('Описание не должно превышать 1000 символов')
      }
    }

    // Type validation
    if (!isUpdate || teamData.type !== undefined) {
      const validTypes = ['public', 'private', 'invite_only']
      if (teamData.type && !validTypes.includes(teamData.type)) {
        errors.push('Недопустимый тип команды')
      }
    }

    // Size validation
    if (teamData.maxMembers !== undefined) {
      if (teamData.maxMembers < 2) {
        errors.push('Минимальный размер команды - 2 участника')
      } else if (teamData.maxMembers > 1000) {
        errors.push('Максимальный размер команды - 1000 участников')
      }
    }

    // Tags validation
    if (teamData.tags !== undefined) {
      if (!Array.isArray(teamData.tags)) {
        errors.push('Теги должны быть массивом')
      } else if (teamData.tags.length > 10) {
        errors.push('Максимум 10 тегов')
      }
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  validateMemberData(memberData) {
    const errors = []

    if (!memberData.userId) {
      errors.push('ID пользователя обязателен')
    }

    const validRoles = ['owner', 'admin', 'member', 'viewer']
    if (memberData.role && !validRoles.includes(memberData.role)) {
      errors.push('Недопустимая роль')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // ===========================
  // CACHE MANAGEMENT
  // ===========================

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
  }

  getFromCache(key) {
    const cached = this.cache.get(key)
    
    if (!cached) return null
    
    // Check if cache is expired
    if (Date.now() - cached.timestamp > this.cacheTimeout) {
      this.cache.delete(key)
      return null
    }
    
    return cached.data
  }

  removeFromCache(key) {
    this.cache.delete(key)
  }

  clearCache() {
    this.cache.clear()
  }

  // ===========================
  // UTILITY METHODS
  // ===========================

  getTeamTypeLabel(type) {
    const labels = {
      public: 'Публичная',
      private: 'Приватная',
      invite_only: 'По приглашениям'
    }
    return labels[type] || type
  }

  getTeamTypeColor(type) {
    const colors = {
      public: 'green',
      private: 'orange',
      invite_only: 'blue'
    }
    return colors[type] || 'gray'
  }

  getMemberRoleLabel(role) {
    const labels = {
      owner: 'Владелец',
      admin: 'Администратор',
      member: 'Участник',
      viewer: 'Наблюдатель'
    }
    return labels[role] || role
  }

  getMemberRoleColor(role) {
    const colors = {
      owner: 'purple',
      admin: 'red',
      member: 'blue',
      viewer: 'gray'
    }
    return colors[role] || 'gray'
  }

  canManageTeam(team, userId) {
    if (!team || !userId) return false
    
    // Check if user is owner
    if (team.owner?._id === userId || team.owner?.id === userId) {
      return true
    }
    
    // Check if user is admin
    const member = team.members?.find(m => 
      (m.user?._id === userId || m.user?.id === userId) && m.role === 'admin'
    )
    
    return !!member
  }

  canInviteMembers(team, userId) {
    if (!team || !userId) return false
    
    // Owner and admins can invite
    return this.canManageTeam(team, userId)
  }

  canRemoveMember(team, userId, targetMemberId) {
    if (!team || !userId || !targetMemberId) return false
    
    // Can't remove yourself
    if (userId === targetMemberId) return false
    
    // Owner can remove anyone except themselves
    if (team.owner?._id === userId || team.owner?.id === userId) {
      return targetMemberId !== userId
    }
    
    // Admins can remove members but not other admins or owner
    const member = team.members?.find(m => 
      (m.user?._id === userId || m.user?.id === userId) && m.role === 'admin'
    )
    
    if (member) {
      const targetMember = team.members?.find(m => 
        m.user?._id === targetMemberId || m.user?.id === targetMemberId
      )
      
      return targetMember?.role === 'member' || targetMember?.role === 'viewer'
    }
    
    return false
  }

  canUpdateMemberRole(team, userId, targetMemberId) {
    if (!team || !userId || !targetMemberId) return false
    
    // Can't update your own role
    if (userId === targetMemberId) return false
    
    // Only owner can update roles
    return team.owner?._id === userId || team.owner?.id === userId
  }

  isTeamMember(team, userId) {
    if (!team || !userId) return false
    
    return team.members?.some(m => 
      m.user?._id === userId || m.user?.id === userId
    ) || false
  }

  isTeamOwner(team, userId) {
    if (!team || !userId) return false
    
    return team.owner?._id === userId || team.owner?.id === userId
  }

  getTeamMemberCount(team) {
    return team.members?.length || 0
  }

  isTeamFull(team) {
    if (!team.maxMembers) return false
    
    return this.getTeamMemberCount(team) >= team.maxMembers
  }

  canJoinTeam(team, userId) {
    if (!team || !userId) return false
    
    // Check if already a member
    if (this.isTeamMember(team, userId)) return false
    
    // Check if team is full
    if (this.isTeamFull(team)) return false
    
    // Check team type
    if (team.type === 'private') return false
    if (team.type === 'invite_only') return false
    
    return true
  }

  formatTeamDate(date) {
    if (!date) return 'Не указана'

    return new Date(date).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  getTeamAgeLabel(createdAt) {
    const created = new Date(createdAt)
    const now = new Date()
    const diffMs = now - created
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
    const diffMonths = Math.floor(diffDays / 30)
    const diffYears = Math.floor(diffDays / 365)
    
    if (diffYears > 0) {
      return `${diffYears} ${diffYears === 1 ? 'год' : 'лет'} назад`
    } else if (diffMonths > 0) {
      return `${diffMonths} ${diffMonths === 1 ? 'месяц' : 'месяцев'} назад`
    } else if (diffDays > 0) {
      return `${diffDays} ${diffDays === 1 ? 'день' : 'дней'} назад`
    } else {
      return 'Сегодня'
    }
  }

  // ===========================
  // SORTING & FILTERING
  // ===========================

  sortTeamsByName(teams, order = 'asc') {
    return [...teams].sort((a, b) => {
      const nameA = a.name.toLowerCase()
      const nameB = b.name.toLowerCase()
      return order === 'asc' 
        ? nameA.localeCompare(nameB)
        : nameB.localeCompare(nameA)
    })
  }

  sortTeamsByMembers(teams, order = 'desc') {
    return [...teams].sort((a, b) => {
      const countA = this.getTeamMemberCount(a)
      const countB = this.getTeamMemberCount(b)
      return order === 'desc' 
        ? countB - countA
        : countA - countB
    })
  }

  sortTeamsByDate(teams, order = 'desc') {
    return [...teams].sort((a, b) => {
      const dateA = new Date(a.createdAt).getTime()
      const dateB = new Date(b.createdAt).getTime()
      return order === 'desc'
        ? dateB - dateA
        : dateA - dateB
    })
  }

  filterTeamsByType(teams, type) {
    return teams.filter(t => t.type === type)
  }

  filterTeamsByTags(teams, tags) {
    return teams.filter(t => 
      tags.some(tag => t.tags?.includes(tag))
    )
  }

  searchTeamsLocally(teams, query) {
    const lowerQuery = query.toLowerCase()
    return teams.filter(t => 
      t.name.toLowerCase().includes(lowerQuery) ||
      t.description?.toLowerCase().includes(lowerQuery) ||
      t.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    )
  }

  // ===========================
  // STATISTICS
  // ===========================

  calculateTeamStats(team) {
    return {
      memberCount: this.getTeamMemberCount(team),
      projectCount: team.projects?.length || 0,
      activityCount: team.activityCount || 0,
      age: this.getTeamAgeLabel(team.createdAt),
      isFull: this.isTeamFull(team),
      capacity: team.maxMembers 
        ? `${this.getTeamMemberCount(team)}/${team.maxMembers}`
        : this.getTeamMemberCount(team),
      fillPercentage: team.maxMembers
        ? Math.round((this.getTeamMemberCount(team) / team.maxMembers) * 100)
        : 0
    }
  }

  getTeamRoleDistribution(team) {
    const distribution = {
      owner: 0,
      admin: 0,
      member: 0,
      viewer: 0
    }
    
    team.members?.forEach(m => {
      if (m.role in distribution) {
        distribution[m.role]++
      }
    })
    
    return distribution
  }

  // ===========================
  // EXPORT / IMPORT
  // ===========================

  exportTeam(team) {
    return {
      name: team.name,
      description: team.description,
      type: team.type,
      tags: team.tags,
      maxMembers: team.maxMembers,
      settings: team.settings,
      exportedAt: new Date().toISOString()
    }
  }

  exportTeamAsJSON(team) {
    const exportData = this.exportTeam(team)
    return JSON.stringify(exportData, null, 2)
  }

  async downloadTeamReport(team, format = 'json') {
    const filename = `team-${team._id || team.id}-report.${format}`
    
    if (format === 'json') {
      const data = this.exportTeam(team)
      const dataStr = JSON.stringify(data, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
    }
  }

  // ===========================
  // URL UTILITIES
  // ===========================

  generateTeamUrl(team, absolute = false) {
    const path = `/teams/${team._id || team.id}`
    
    if (absolute) {
      return `${window.location.origin}${path}`
    }
    
    return path
  }

  parseTeamUrl(url) {
    const match = url.match(/\/teams\/([^\/]+)/)
    
    if (!match) return null
    
    return {
      teamId: match[1]
    }
  }

  // ===========================
  // SHARE
  // ===========================

  async shareTeam(team, platform = 'twitter') {
    const url = this.generateTeamUrl(team, true)
    const text = `Присоединяйтесь к команде: ${team.name}`
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
      email: `mailto:?subject=${encodeURIComponent(team.name)}&body=${encodeURIComponent(url)}`
    }
    
    const shareUrl = shareUrls[platform]
    
    if (shareUrl) {
      window.open(shareUrl, '_blank', 'width=600,height=400')
      return { success: true }
    }
    
    // Try native share API
    if (navigator.share) {
      try {
        await navigator.share({
          title: team.name,
          text: team.description?.substring(0, 200) || '',
          url
        })
        return { success: true }
      } catch (error) {
        return { success: false, error: error.message }
      }
    }
    
    return { success: false, error: 'Платформа не поддерживается' }
  }

  async copyTeamLink(team) {
    try {
      const url = this.generateTeamUrl(team, true)
      await navigator.clipboard.writeText(url)
      
      return {
        success: true,
        message: 'Ссылка скопирована'
      }
    } catch (error) {
      return {
        success: false,
        error: 'Не удалось скопировать ссылку'
      }
    }
  }

  // ===========================
  // NOTIFICATIONS
  // ===========================

  getTeamNotifications(team, userId) {
    const notifications = []
    
    // Check if user can manage team
    const canManage = this.canManageTeam(team, userId)
    
    if (!canManage) {
      return notifications
    }
    
    // New join requests
    if (team.pendingRequests > 0) {
      notifications.push({
        type: 'info',
        priority: 'medium',
        message: `${team.pendingRequests} новых запросов на вступление`
      })
    }
    
    // Team is almost full
    if (team.maxMembers) {
      const fillPercentage = (this.getTeamMemberCount(team) / team.maxMembers) * 100
      if (fillPercentage >= 90) {
        notifications.push({
          type: 'warning',
          priority: 'low',
          message: 'Команда почти заполнена'
        })
      }
    }
    
    // No recent activity
    if (team.lastActivityAt) {
      const daysSinceActivity = Math.floor(
        (Date.now() - new Date(team.lastActivityAt).getTime()) / (1000 * 60 * 60 * 24)
      )
      
      if (daysSinceActivity > 30) {
        notifications.push({
          type: 'info',
          priority: 'low',
          message: 'Команда неактивна более месяца'
        })
      }
    }
    
    return notifications
  }

  // ===========================
  // OFFLINE SUPPORT
  // ===========================

  cacheTeamForOffline(team) {
    try {
      const cached = JSON.parse(localStorage.getItem('offlineTeams') || '{}')
      cached[team._id || team.id] = {
        team,
        cachedAt: Date.now()
      }
      localStorage.setItem('offlineTeams', JSON.stringify(cached))
      return true
    } catch (error) {
      console.error('Error caching team:', error)
      return false
    }
  }

  getOfflineTeam(teamId) {
    try {
      const cached = JSON.parse(localStorage.getItem('offlineTeams') || '{}')
      const item = cached[teamId]
      
      if (!item) return null
      
      // Check if cache is still valid (24 hours)
      const maxAge = 24 * 60 * 60 * 1000
      if (Date.now() - item.cachedAt > maxAge) {
        return null
      }
      
      return item.team
    } catch (error) {
      console.error('Error getting offline team:', error)
      return null
    }
  }

  clearOfflineCache() {
    try {
      localStorage.removeItem('offlineTeams')
      return true
    } catch (error) {
      console.error('Error clearing offline cache:', error)
      return false
    }
  }

  // ===========================
  // ERROR HANDLING
  // ===========================

  handleTeamError(error, context = '') {
    const errorInfo = {
      message: error.message || 'Unknown error',
      code: error.code || 'UNKNOWN_ERROR',
      context,
      timestamp: new Date().toISOString(),
      stack: error.stack
    }
    
    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('❌ Team Error:', errorInfo)
    }
    
    // Send to error tracking service
    if (window.errorTracker) {
      window.errorTracker.captureException(error, { context })
    }
    
    return errorInfo
  }

  // ===========================
  // BATCH OPERATIONS
  // ===========================

  async batchInviteMembers(teamId, userEmails, role = 'member') {
    const results = {
      successful: [],
      failed: []
    }
    
    for (const email of userEmails) {
      try {
        const result = await this.inviteMembers(teamId, [{
          email,
          role
        }])
        
        if (result.success) {
          results.successful.push(email)
        } else {
          results.failed.push({ email, error: result.error })
        }
      } catch (error) {
        results.failed.push({ email, error: error.message })
      }
    }
    
    return results
  }

  async batchRemoveMembers(teamId, userIds) {
    const results = {
      successful: [],
      failed: []
    }
    
    for (const userId of userIds) {
      try {
        const result = await this.removeMember(teamId, userId)
        
        if (result.success) {
          results.successful.push(userId)
        } else {
          results.failed.push({ userId, error: result.error })
        }
      } catch (error) {
        results.failed.push({ userId, error: error.message })
      }
    }
    
    return results
  }

  // ===========================
  // ANALYTICS
  // ===========================

  trackTeamActivity(team, action, userId) {
    const activity = {
      teamId: team._id || team.id,
      userId,
      action,
      timestamp: new Date().toISOString(),
      metadata: {
        teamName: team.name,
        teamType: team.type
      }
    }
    
    // Store in localStorage
    const activities = JSON.parse(localStorage.getItem('teamActivities') || '[]')
    activities.push(activity)
    
    // Keep only last 100 activities
    if (activities.length > 100) {
      activities.shift()
    }
    
    localStorage.setItem('teamActivities', JSON.stringify(activities))
    
    return activity
  }

  getRecentTeamActivities(limit = 10) {
    const activities = JSON.parse(localStorage.getItem('teamActivities') || '[]')
    return activities.slice(-limit).reverse()
  }

  // ===========================
  // TESTING UTILITIES
  // ===========================

  createMockTeam(overrides = {}) {
    return {
      _id: 'mock-' + Math.random().toString(36).substr(2, 9),
      name: 'Mock Team',
      description: 'This is a mock team for testing',
      type: 'public',
      tags: ['test', 'mock'],
      owner: {
        _id: 'user-1',
        firstName: 'John',
        lastName: 'Doe'
      },
      members: [],
      maxMembers: 50,
      projects: [],
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides
    }
  }

  generateTestData(count = 10) {
    const teams = []
    const types = ['public', 'private', 'invite_only']
    
    for (let i = 0; i < count; i++) {
      teams.push(this.createMockTeam ({
        name: `Test Team ${i + 1}`,
        type: types[Math.floor(Math.random() * types.length)],
        members: Array.from(
          { length: Math.floor(Math.random() * 20) + 1 },
          (_, j) => ({
            user: {
              _id: `user-${j}`,
              firstName: `User ${j}`,
              lastName: `Test`
            },
            role: j === 0 ? 'owner' : Math.random() > 0.8 ? 'admin' : 'member',
            joinedAt: new Date(Date.now() - Math.random() * 365 * 24 * 60 * 60 * 1000).toISOString()
          })
        ),
        maxMembers: Math.floor(Math.random() * 50) + 10,
        projects: Array.from(
          { length: Math.floor(Math.random() * 5) },
          (_, k) => ({ _id: `project-${k}`, name: `Project ${k}` })
        )
      }))
    }
    
    return teams
  }

  // ===========================
  // TEAM COMPARISON
  // ===========================

  compareTeams(team1, team2) {
    return {
      memberDifference: this.getTeamMemberCount(team1) - this.getTeamMemberCount(team2),
      projectDifference: (team1.projects?.length || 0) - (team2.projects?.length || 0),
      ageDifference: new Date(team1.createdAt) - new Date(team2.createdAt),
      sameType: team1.type === team2.type,
      commonTags: (team1.tags || []).filter(tag => (team2.tags || []).includes(tag))
    }
  }

  // ===========================
  // TEAM INSIGHTS
  // ===========================

  getTeamInsights(team) {
    const insights = []
    const stats = this.calculateTeamStats(team)
    
    // Size insights
    if (stats.fillPercentage >= 90) {
      insights.push({
        type: 'warning',
        category: 'capacity',
        message: 'Команда почти заполнена. Рассмотрите увеличение лимита участников.'
      })
    }
    
    if (stats.memberCount < 3) {
      insights.push({
        type: 'info',
        category: 'growth',
        message: 'Небольшая команда. Пригласите больше участников для повышения продуктивности.'
      })
    }
    
    // Activity insights
    if (team.lastActivityAt) {
      const daysSinceActivity = Math.floor(
        (Date.now() - new Date(team.lastActivityAt).getTime()) / (1000 * 60 * 60 * 24)
      )
      
      if (daysSinceActivity > 14) {
        insights.push({
          type: 'warning',
          category: 'activity',
          message: 'Команда неактивна более 2 недель.'
        })
      }
    }
    
    // Project insights
    if (stats.projectCount === 0) {
      insights.push({
        type: 'info',
        category: 'projects',
        message: 'У команды пока нет проектов. Создайте первый проект!'
      })
    } else if (stats.projectCount > 10) {
      insights.push({
        type: 'success',
        category: 'projects',
        message: 'Отличная работа! У команды много активных проектов.'
      })
    }
    
    // Role distribution insights
    const roleDistribution = this.getTeamRoleDistribution(team)
    const adminCount = roleDistribution.admin
    const memberCount = roleDistribution.member
    
    if (memberCount > 10 && adminCount === 0) {
      insights.push({
        type: 'info',
        category: 'management',
        message: 'Рассмотрите назначение администраторов для помощи в управлении командой.'
      })
    }
    
    return insights
  }

  // ===========================
  // TEAM RECOMMENDATIONS
  // ===========================

  getRecommendedTeams(userProfile, allTeams, limit = 10) {
    const { interests, skills, projects } = userProfile
    
    const scored = allTeams
      .filter(team => !this.isTeamMember(team, userProfile.userId))
      .map(team => {
        let score = 0
        
        // Match interests with tags
        if (interests && team.tags) {
          const matchedTags = team.tags.filter(tag => 
            interests.includes(tag)
          )
          score += matchedTags.length * 10
        }
        
        // Match skills
        if (skills && team.requiredSkills) {
          const matchedSkills = team.requiredSkills.filter(skill =>
            skills.includes(skill)
          )
          score += matchedSkills.length * 15
        }
        
        // Similar project types
        if (projects && team.projects) {
          score += Math.min(projects.length, team.projects.length) * 5
        }
        
        // Team activity boost
        if (team.lastActivityAt) {
          const daysSinceActivity = Math.floor(
            (Date.now() - new Date(team.lastActivityAt).getTime()) / (1000 * 60 * 60 * 24)
          )
          if (daysSinceActivity < 7) {
            score += 20
          }
        }
        
        // Size preference (mid-sized teams)
        const memberCount = this.getTeamMemberCount(team)
        if (memberCount >= 5 && memberCount <= 15) {
          score += 10
        }
        
        return { team, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
    
    return scored.map(s => s.team)
  }

  // ===========================
  // TEAM HEALTH SCORE
  // ===========================

  calculateTeamHealthScore(team) {
    let health = 0
    let maxHealth = 100
    
    // Activity score (30 points)
    if (team.lastActivityAt) {
      const daysSinceActivity = Math.floor(
        (Date.now() - new Date(team.lastActivityAt).getTime()) / (1000 * 60 * 60 * 24)
      )
      
      if (daysSinceActivity <= 7) {
        health += 30
      } else if (daysSinceActivity <= 14) {
        health += 20
      } else if (daysSinceActivity <= 30) {
        health += 10
      }
    }
    
    // Member engagement (25 points)
    const memberCount = this.getTeamMemberCount(team)
    if (memberCount >= 5) {
      health += 25
    } else {
      health += memberCount * 5
    }
    
    // Project activity (20 points)
    const projectCount = team.projects?.length || 0
    if (projectCount >= 3) {
      health += 20
    } else {
      health += projectCount * 6
    }
    
    // Management structure (15 points)
    const roleDistribution = this.getTeamRoleDistribution(team)
    if (roleDistribution.admin > 0) {
      health += 15
    } else if (memberCount > 5) {
      health += 5
    }
    
    // Completeness (10 points)
    if (team.description && team.description.length > 50) health += 5
    if (team.tags && team.tags.length >= 3) health += 5
    
    return {
      score: Math.round(health),
      maxScore: maxHealth,
      percentage: Math.round((health / maxHealth) * 100),
      level: health >= 80 ? 'excellent' : 
             health >= 60 ? 'good' : 
             health >= 40 ? 'fair' : 'poor',
      color: health >= 80 ? 'green' :
             health >= 60 ? 'blue' :
             health >= 40 ? 'yellow' : 'red'
    }
  }

  // ===========================
  // MEMBER PERFORMANCE
  // ===========================

  getMemberPerformance(team, userId) {
    const member = team.members?.find(m => 
      m.user?._id === userId || m.user?.id === userId
    )
    
    if (!member) return null
    
    const joinedDate = new Date(member.joinedAt)
    const daysSinceJoined = Math.floor(
      (Date.now() - joinedDate.getTime()) / (1000 * 60 * 60 * 24)
    )
    
    return {
      role: member.role,
      joinedAt: member.joinedAt,
      daysSinceJoined,
      contributionScore: member.contributionScore || 0,
      tasksCompleted: member.tasksCompleted || 0,
      projectsParticipated: member.projectsParticipated || 0,
      lastActiveAt: member.lastActiveAt
    }
  }

  getTopPerformers(team, limit = 5) {
    return (team.members || [])
      .sort((a, b) => 
        (b.contributionScore || 0) - (a.contributionScore || 0)
      )
      .slice(0, limit)
  }

  // ===========================
  // TEAM MILESTONES
  // ===========================

  getTeamMilestones(team) {
    const milestones = []
    const memberCount = this.getTeamMemberCount(team)
    const projectCount = team.projects?.length || 0
    
    // Member milestones
    if (memberCount >= 10 && !team.milestones?.includes('10_members')) {
      milestones.push({
        type: 'members',
        value: 10,
        message: '🎉 Команда достигла 10 участников!',
        achieved: true
      })
    }
    
    if (memberCount >= 25 && !team.milestones?.includes('25_members')) {
      milestones.push({
        type: 'members',
        value: 25,
        message: '🚀 25 участников в команде!',
        achieved: true
      })
    }
    
    if (memberCount >= 50 && !team.milestones?.includes('50_members')) {
      milestones.push({
        type: 'members',
        value: 50,
        message: '⭐ Большая команда - 50 участников!',
        achieved: true
      })
    }
    
    // Project milestones
    if (projectCount >= 5 && !team.milestones?.includes('5_projects')) {
      milestones.push({
        type: 'projects',
        value: 5,
        message: '💼 5 проектов в портфолио!',
        achieved: true
      })
    }
    
    if (projectCount >= 10 && !team.milestones?.includes('10_projects')) {
      milestones.push({
        type: 'projects',
        value: 10,
        message: '🏆 10 проектов - отличная работа!',
        achieved: true
      })
    }
    
    // Age milestones
    const ageInDays = Math.floor(
      (Date.now() - new Date(team.createdAt).getTime()) / (1000 * 60 * 60 * 24)
    )
    
    if (ageInDays >= 365 && !team.milestones?.includes('1_year')) {
      milestones.push({
        type: 'age',
        value: 1,
        message: '🎂 Команде исполнился год!',
        achieved: true
      })
    }
    
    return milestones
  }

  // ===========================
  // TEAM COLLABORATION TOOLS
  // ===========================

  async createTeamChannel(teamId, channelData) {
    try {
      const response = await api.post(`/teams/${teamId}/channels`, channelData)

      return {
        success: true,
        channel: response.data.channel,
        message: 'Канал создан'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamChannels(teamId) {
    try {
      const response = await api.get(`/teams/${teamId}/channels`)

      return {
        success: true,
        channels: response.data.channels
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateTeamChannel(teamId, channelId, channelData) {
    try {
      const response = await api.patch(
        `/teams/${teamId}/channels/${channelId}`,
        channelData
      )

      return {
        success: true,
        channel: response.data.channel,
        message: 'Канал обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamChannel(teamId, channelId) {
    try {
      await api.delete(`/teams/${teamId}/channels/${channelId}`)

      return {
        success: true,
        message: 'Канал удален'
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
  // TEAM EVENTS
  // ===========================

  async createTeamEvent(teamId, eventData) {
    try {
      const response = await api.post(`/teams/${teamId}/events`, eventData)

      return {
        success: true,
        event: response.data.event,
        message: 'Событие создано'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamEvents(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/events`, { params })

      return {
        success: true,
        events: response.data.events,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateTeamEvent(teamId, eventId, eventData) {
    try {
      const response = await api.patch(
        `/teams/${teamId}/events/${eventId}`,
        eventData
      )

      return {
        success: true,
        event: response.data.event,
        message: 'Событие обновлено'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamEvent(teamId, eventId) {
    try {
      await api.delete(`/teams/${teamId}/events/${eventId}`)

      return {
        success: true,
        message: 'Событие удалено'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async rsvpTeamEvent(teamId, eventId, status) {
    try {
      const response = await api.post(
        `/teams/${teamId}/events/${eventId}/rsvp`,
        { status }
      )

      return {
        success: true,
        rsvp: response.data.rsvp,
        message: 'RSVP обновлен'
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
  // TEAM RESOURCES
  // ===========================

  async uploadTeamResource(teamId, file, metadata = {}) {
    try {
      const formData = new FormData()
      formData.append('file', file)
      Object.keys(metadata).forEach(key => {
        formData.append(key, metadata[key])
      })

      const response = await api.post(
        `/teams/${teamId}/resources`,
        formData,
        {
          headers: {
            'Content-Type': 'multipart/form-data'
          }
        }
      )

      return {
        success: true,
        resource: response.data.resource,
        message: 'Ресурс загружен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamResources(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/resources`, { params })

      return {
        success: true,
        resources: response.data.resources,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamResource(teamId, resourceId) {
    try {
      await api.delete(`/teams/${teamId}/resources/${resourceId}`)

      return {
        success: true,
        message: 'Ресурс удален'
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
  // TEAM DISCUSSIONS
  // ===========================

  async createTeamDiscussion(teamId, discussionData) {
    try {
      const response = await api.post(
        `/teams/${teamId}/discussions`,
        discussionData
      )

      return {
        success: true,
        discussion: response.data.discussion,
        message: 'Обсуждение создано'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamDiscussions(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/discussions`, { params })

      return {
        success: true,
        discussions: response.data.discussions,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateTeamDiscussion(teamId, discussionId, discussionData) {
    try {
      const response = await api.patch(
        `/teams/${teamId}/discussions/${discussionId}`,
        discussionData
      )

      return {
        success: true,
        discussion: response.data.discussion,
        message: 'Обсуждение обновлено'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamDiscussion(teamId, discussionId) {
    try {
      await api.delete(`/teams/${teamId}/discussions/${discussionId}`)

      return {
        success: true,
        message: 'Обсуждение удалено'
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
  // TEAM ANNOUNCEMENTS
  // ===========================

  async createTeamAnnouncement(teamId, announcementData) {
    try {
      const response = await api.post(
        `/teams/${teamId}/announcements`,
        announcementData
      )

      return {
        success: true,
        announcement: response.data.announcement,
        message: 'Объявление создано'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTeamAnnouncements(teamId, params = {}) {
    try {
      const response = await api.get(`/teams/${teamId}/announcements`, { params })

      return {
        success: true,
        announcements: response.data.announcements,
        total: response.data.total
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteTeamAnnouncement(teamId, announcementId) {
    try {
      await api.delete(`/teams/${teamId}/announcements/${announcementId}`)

      return {
        success: true,
        message: 'Объявление удалено'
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
  // KEYBOARD SHORTCUTS
  // ===========================

  registerTeamKeyboardShortcuts(callbacks = {}) {
    const handleKeyDown = (event) => {
      const { ctrlKey, metaKey, key } = event
      const isMod = ctrlKey || metaKey
      
      // Ctrl/Cmd + N - New Team
      if (isMod && key === 'n' && callbacks.onNew) {
        event.preventDefault()
        callbacks.onNew()
      }
      
      // Ctrl/Cmd + I - Invite Members
      if (isMod && key === 'i' && callbacks.onInvite) {
        event.preventDefault()
        callbacks.onInvite()
      }
      
      // Ctrl/Cmd + S - Settings
      if (isMod && key === 's' && callbacks.onSettings) {
        event.preventDefault()
        callbacks.onSettings()
      }
      
      // Escape - Close
      if (key === 'Escape' && callbacks.onClose) {
        event.preventDefault()
        callbacks.onClose()
      }
    }
    
    document.addEventListener('key down', handleKeyDown)
    
    // Return cleanup function
    return () => {
      document.removeEventListener('keydown', handleKeyDown)
    }
  }

  // ===========================
  // ACCESSIBILITY
  // ===========================

  getTeamAriaLabel(team) {
    const memberCount = this.getTeamMemberCount(team)
    const projectCount = team.projects?.length || 0
    const typeLabel = this.getTeamTypeLabel(team.type)
    
    return `${team.name}, ${typeLabel}, ${memberCount} участников, ${projectCount} проектов`
  }

  // ===========================
  // LOCALIZATION
  // ===========================

  localizeTeamType(type, locale = 'ru') {
    const translations = {
      ru: {
        public: 'Публичная',
        private: 'Приватная',
        invite_only: 'По приглашениям'
      },
      en: {
        public: 'Public',
        private: 'Private',
        invite_only: 'Invite Only'
      }
    }
    
    return translations[locale]?.[type] || type
  }

  localizeTeamRole(role, locale = 'ru') {
    const translations = {
      ru: {
        owner: 'Владелец',
        admin: 'Администратор',
        member: 'Участник',
        viewer: 'Наблюдатель'
      },
      en: {
        owner: 'Owner',
        admin: 'Admin',
        member: 'Member',
        viewer: 'Viewer'
      }
    }
    
    return translations[locale]?.[role] || role
  }

  // ===========================
  // PRINTING
  // ===========================

  printTeam(team) {
    const stats = this.calculateTeamStats(team)
    const healthScore = this.calculateTeamHealthScore(team)
    
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${team.name} - Печать</title>
        <style>
          body {
            font-family: Arial, sans-serif;
            padding: 20px;
            max-width: 800px;
            margin: 0 auto;
          }
          h1 { color: #333; }
          h2 { color: #666; margin-top: 20px; }
          .stat {
            display: flex;
            justify-content: space-between;
            padding: 10px;
            border-bottom: 1px solid #eee;
          }
          .section {
            margin: 20px 0;
            padding: 15px;
            background: #f9f9f9;
            border-radius: 8px;
          }
          .member {
            padding: 8px;
            border-bottom: 1px solid #eee;
          }
          .badge {
            display: inline-block;
            padding: 4px 8px;
            border-radius: 4px;
            font-size: 12px;
            margin: 2px;
          }
          @media print {
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <button onclick="window.print()">Печать</button>
        
        <h1>${team.name}</h1>
        <p><strong>${this.getTeamTypeLabel(team.type)}</strong></p>
        
        <div class="section">
          <h2>Описание</h2>
          <p>${team.description || 'Нет описания'}</p>
        </div>
        
        <div class="section">
          <h2>Статистика</h2>
          <div class="stat">
            <span>Участников:</span>
            <strong>${stats.memberCount} ${stats.capacity ? `/ ${team.maxMembers}` : ''}</strong>
          </div>
          <div class="stat">
            <span>Проектов:</span>
            <strong>${stats.projectCount}</strong>
          </div>
          <div class="stat">
            <span>Создана:</span>
            <strong>${this.formatTeamDate(team.createdAt)}</strong>
          </div>
          <div class="stat">
            <span>Здоровье команды:</span>
            <strong>${healthScore.percentage}% (${healthScore.level})</strong>
          </div>
        </div>
        
        ${team.tags && team.tags.length > 0 ? `
          <div class="section">
            <h2>Теги</h2>
            ${team.tags.map(tag => `<span class="badge">${tag}</span>`).join('')}
          </div>
        ` : ''}
        
        <div class="section">
          <h2>Участники (${stats.memberCount})</h2>
          ${(team.members || []).map(m => `
            <div class="member">
              <strong>${m.user.firstName} ${m.user.lastName}</strong>
              <span style="color: #666;"> - ${this.getMemberRoleLabel(m.role)}</span>
            </div>
          `).join('')}
        </div>
        
        ${team.projects && team.projects.length > 0 ? `
          <div class="section">
            <h2>Проекты (${team.projects.length})</h2>
            ${team.projects.map(p => `
              <div class="member">
                ${p.name}
              </div>
            `).join('')}
          </div>
        ` : ''}
        
        <p style="margin-top: 40px; color: #999; font-size: 12px;">
          Распечатано: ${new Date().toLocaleString('ru-RU')}
        </p>
      </body>
      </html>
    `)
    
    printWindow.document.close()
  }

  // ===========================
  // DEBUGGING
  // ===========================

  debugTeam(team) {
    console.group(`🔍 Team Debug: ${team.name}`)
    console.log('ID:', team._id || team.id)
    console.log('Type:', team.type)
    console.log('Members:', this.getTeamMemberCount(team))
    console.log('Projects:', team.projects?.length || 0)
    console.log('Stats:', this.calculateTeamStats(team))
    console.log('Health:', this.calculateTeamHealthScore(team))
    console.log('Insights:', this.getTeamInsights(team))
    console.groupEnd()
  }

  validateTeamIntegrity(team) {
    const issues = []
    
    if (!team.name) issues.push('Missing name')
    if (!team.type) issues.push('Missing type')
    if (!team.owner) issues.push('Missing owner')
    if (!team.members || !Array.isArray(team.members)) issues.push('Invalid members array')
    
    const memberCount = this.getTeamMemberCount(team)
    if (team.maxMembers && memberCount > team.maxMembers) {
      issues.push('Member count exceeds max members')
    }
    
    return {
      isValid: issues.length === 0,
      issues
    }
  }
}

// ===========================
// CREATE AND EXPORT INSTANCE
// ===========================

const teamService = new TeamService()

export default teamService

export {
  teamService as default,
  TeamService
}

// ===========================
// ADDITIONAL UTILITY FUNCTIONS
// ===========================

// Format team for display
export const formatTeamForDisplay = (team) => {
  return {
    ...team,
    formattedDate: teamService.formatTeamDate(team.createdAt),
    ageLabel: teamService.getTeamAgeLabel(team.createdAt),
    typeLabel: teamService.getTeamTypeLabel(team.type),
    typeColor: teamService.getTeamTypeColor(team.type),
    stats: teamService.calculateTeamStats(team),
    healthScore: teamService.calculateTeamHealthScore(team)
  }
}

// ===========================
// TEAM CONSTANTS
// ===========================

export const TEAM_TYPES = [
  {
    value: 'public',
    label: 'Публичная',
    description: 'Любой может присоединиться',
    icon: '🌍'
  },
  {
    value: 'private',
    label: 'Приватная',
    description: 'Только по приглашению',
    icon: '🔒'
  },
  {
    value: 'invite_only',
    label: 'По приглашениям',
    description: 'Требуется одобрение запроса',
    icon: '✉️'
  }
]

export const TEAM_ROLES = [
  {
    value: 'owner',
    label: 'Владелец',
    color: 'purple',
    permissions: ['all'],
    description: 'Полный контроль над командой'
  },
  {
    value: 'admin',
    label: 'Администратор',
    color: 'red',
    permissions: ['manage_members', 'manage_projects', 'manage_settings'],
    description: 'Может управлять участниками и настройками'
  },
  {
    value: 'member',
    label: 'Участник',
    color: 'blue',
    permissions: ['view', 'contribute'],
    description: 'Может участвовать в проектах'
  },
  {
    value: 'viewer',
    label: 'Наблюдатель',
    color: 'gray',
    permissions: ['view'],
    description: 'Только просмотр'
  }
]

export const TEAM_SORT_OPTIONS = [
  { value: 'name', label: 'По названию', icon: '🔤' },
  { value: 'members', label: 'По участникам', icon: '👥' },
  { value: 'date', label: 'По дате создания', icon: '📅' },
  { value: 'activity', label: 'По активности', icon: '⚡' },
  { value: 'projects', label: 'По проектам', icon: '💼' }
]

export const TEAM_FILTER_PRESETS = {
  my: {
    name: 'Мои команды',
    filters: {
      my: true
    }
  },
  public: {
    name: 'Публичные',
    filters: {
      type: 'public'
    }
  },
  active: {
    name: 'Активные',
    filters: {
      sortBy: 'activity',
      sortOrder: 'desc'
    }
  },
  popular: {
    name: 'Популярные',
    filters: {
      sortBy: 'members',
      sortOrder: 'desc',
      membersMin: 10
    }
  }
}

export const TEAM_VALIDATION_RULES = {
  name: {
    minLength: 3,
    maxLength: 100,
    required: true
  },
  description: {
    maxLength: 1000
  },
  type: {
    required: true,
    values: ['public', 'private', 'invite_only']
  },
  maxMembers: {
    min: 2,
    max: 1000
  },
  tags: {
    maxCount: 10,
    maxLength: 30
  }
}

export const TEAM_UI_CONFIG = {
  pagination: {
    defaultPageSize: 12,
    pageSizeOptions: [12, 24, 48, 96]
  },
  grid: {
    columns: {
      mobile: 1,
      tablet: 2,
      desktop: 3,
      wide: 4
    }
  },
  maxMemberDisplay: 5,
  maxProjectDisplay: 3,
  maxTagDisplay: 5
}

export const TEAM_ANALYTICS_EVENTS = {
  VIEW: 'team_viewed',
  CREATE: 'team_created',
  UPDATE: 'team_updated',
  DELETE: 'team_deleted',
  JOIN: 'team_joined',
  LEAVE: 'team_left',
  INVITE: 'team_member_invited',
  REMOVE: 'team_member_removed',
  SEARCH: 'team_searched'
}

// Track team analytics event
export const trackTeamEvent = (eventName, data = {}) => {
  if (window.analytics) {
    window.analytics.track(eventName, {
      timestamp: new Date().toISOString(),
      ...data
    })
  }
  
  if (import.meta.env.DEV) {
    console.log('📊 Team Analytics:', eventName, data)
  }
}

// ===========================
// COLOR UTILITIES
// ===========================

export const getTeamTypeColor = (type) => {
  const colors = {
    public: '#10B981',
    private: '#F59E0B',
    invite_only: '#3B82F6'
  }
  return colors[type] || '#6B7280'
}

export const getRoleColor = (role) => {
  const colors = {
    owner: '#8B5CF6',
    admin: '#EF4444',
    member: '#3B82F6',
    viewer: '#6B7280'
  }
  return colors[role] || '#6B7280'
}

export const getHealthColor = (percentage) => {
  if (percentage >= 80) return '#10B981' // green
  if (percentage >= 60) return '#3B82F6' // blue
  if (percentage >= 40) return '#F59E0B' // yellow
  return '#EF4444' // red
}

// ===========================
// TEXT UTILITIES
// ===========================

export const truncateTeamName = (name, maxLength = 30) => {
  if (!name || name.length <= maxLength) return name
  return name.substring(0, maxLength).trim() + '...'
}

export const truncateTeamDescription = (description, maxLength = 150) => {
  if (!description || description.length <= maxLength) return description
  return description.substring(0, maxLength).trim() + '...'
}

export const highlightTeamText = (text, searchTerm) => {
  if (!searchTerm || !text) return text
  
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

// ===========================
// URL UTILITIES
// ===========================

export const buildTeamUrl = (teamId, section = '') => {
  const base = `/teams/${teamId}`
  return section ? `${base}/${section}` : base
}

export const getTeamShareUrl = (team) => {
  const url = teamService.generateTeamUrl(team, true)
  return {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(team.name)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(team.name)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(team.name + ' ' + url)}`,
    email: `mailto:?subject=${encodeURIComponent(team.name)}&body=${encodeURIComponent(url)}`
  }
}

// ===========================
// DATE UTILITIES
// ===========================

export const formatTeamDateRelative = (date) => {
  const now = new Date()
  const teamDate = new Date(date)
  const diffMs = now - teamDate
  const diffSecs = Math.floor(diffMs / 1000)
  const diffMins = Math.floor(diffSecs / 60)
  const diffHours = Math.floor(diffMins / 60)
  const diffDays = Math.floor(diffHours / 24)
  const diffMonths = Math.floor(diffDays / 30)
  const diffYears = Math.floor(diffDays / 365)
  
  if (diffSecs < 60) return 'только что'
  if (diffMins < 60) return `${diffMins} мин назад`
  if (diffHours < 24) return `${diffHours} ч назад`
  if (diffDays < 30) return `${diffDays} дн назад`
  if (diffMonths < 12) return `${diffMonths} мес назад`
  return `${diffYears} ${diffYears === 1 ? 'год' : 'лет'} назад`
}

export const isTeamNew = (createdAt, days = 7) => {
  const created = new Date(createdAt)
  const now = new Date()
  const diffDays = (now - created) / (1000 * 60 * 60 * 24)
  return diffDays <= days
}

// ===========================
// NOTIFICATION HELPERS
// ===========================

export const showTeamNotification = (type, message, duration = 3000) => {
  const notification = document.createElement('div')
  notification.className = `team-notification team-notification-${type}`
  notification.textContent = message
  
  notification.style.cssText = `
    position: fixed;
    top: 20px;
    right: 20px;
    padding: 16px 24px;
    border-radius: 8px;
    background: ${type === 'success' ? '#10B981' : type === 'error' ? '#EF4444' : '#3B82F6'};
    color: white;
    font-weight: 500;
    box-shadow: 0 10px 15px -3px rgba(0, 0, 0, 0.1);
    z-index: 9999;
    animation: slideIn 0.3s ease-out;
  `
  
  document.body.appendChild(notification)
  
  setTimeout(() => {
    notification.style.animation = 'slideOut 0.3s ease-in'
    setTimeout(() => {
      document.body.removeChild(notification)
    }, 300)
  }, duration)
}

// ===========================
// STORAGE HELPERS
// ===========================

export const saveTeamToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Error saving team to localStorage:', error)
    return false
  }
}

export const loadTeamFromLocalStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error('Error loading team from localStorage:', error)
    return defaultValue
  }
}

// ===========================
// PERFORMANCE UTILITIES
// ===========================

export const debounceTeamSearch = (func, wait = 300) => {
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

export const throttleTeamScroll = (func, limit = 100) => {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// ===========================
// FINAL EXPORTS
// ===========================

export {
  teamService,
  TeamService,
  formatTeamForDisplay,
  trackTeamEvent,
  debounceTeamSearch,
  throttleTeamScroll,
  getTeamTypeColor,
  getRoleColor,
  getHealthColor,
  truncateTeamName,
  truncateTeamDescription,
  highlightTeamText,
  buildTeamUrl,
  getTeamShareUrl,
  formatTeamDateRelative,
  isTeamNew,
  showTeamNotification,
  saveTeamToLocalStorage,
  loadTeamFromLocalStorage
}