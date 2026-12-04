import api, { handleAPIError } from './api'
import { projectsAPI } from './api'

// ===========================
// PROJECT SERVICE CLASS
// ===========================

class ProjectService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5 minutes
  }

  // ===========================
  // GET PROJECTS
  // ===========================

  async getAllProjects(params = {}) {
    try {
      const cacheKey = `projects_${JSON.stringify(params)}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          projects: cached.data,
          total: cached.total,
          cached: true
        }
      }

      const response = await projectsAPI.getAll(params)

      this.setCache(cacheKey, {
        data: response.projects,
        total: response.total
      })

      return {
        success: true,
        projects: response.projects,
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

  async getProjectById(id) {
    try {
      const cacheKey = `project_${id}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          project: cached,
          cached: true
        }
      }

      const response = await projectsAPI.getById(id)
      const project = response.project

      this.setCache(cacheKey, project)

      return {
        success: true,
        project
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getMyProjects(params = {}) {
    try {
      const response = await projectsAPI.getMy(params)

      return {
        success: true,
        projects: response.projects,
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

  async getFeaturedProjects() {
    try {
      const cacheKey = 'featured_projects'
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          projects: cached,
          cached: true
        }
      }

      const response = await projectsAPI.getFeatured()

      this.setCache(cacheKey, response.projects)

      return {
        success: true,
        projects: response.projects
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getTrendingProjects() {
    try {
      const cacheKey = 'trending_projects'
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          projects: cached,
          cached: true
        }
      }

      const response = await projectsAPI.getTrending()

      this.setCache(cacheKey, response.projects)

      return {
        success: true,
        projects: response.projects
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

  async createProject(projectData) {
    try {
      // Validate project data
      const validation = this.validateProjectData(projectData)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await projectsAPI.create(projectData)

      // Clear cache
      this.clearCache()

      return {
        success: true,
        project: response.project,
        message: 'Проект успешно создан!'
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

  async updateProject(id, projectData) {
    try {
      // Validate project data
      const validation = this.validateProjectData(projectData, true)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await projectsAPI.update(id, projectData)

      // Clear cache for this project
      this.removeFromCache(`project_${id}`)
      this.clearCache() // Clear list cache

      return {
        success: true,
        project: response.project,
        message: 'Проект успешно обновлен!'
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

  async deleteProject(id) {
    try {
      await projectsAPI.delete(id)

      // Clear cache
      this.removeFromCache(`project_${id}`)
      this.clearCache()

      return {
        success: true,
        message: 'Проект успешно удален'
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
  // SEARCH
  // ===========================

  async searchProjects(query, filters = {}) {
    try {
      if (!query || query.trim().length < 2) {
        return {
          success: false,
          error: 'Запрос должен содержать минимум 2 символа'
        }
      }

      const response = await projectsAPI.search(query, filters)

      return {
        success: true,
        projects: response.projects,
        total: response.total,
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
  // LIKES
  // ===========================

  async likeProject(id) {
    try {
      const response = await projectsAPI.like(id)

      // Update cache
      const cacheKey = `project_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.likes = response.likes
        cached.isLiked = true
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        likes: response.likes,
        message: 'Проект добавлен в избранное'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async unlikeProject(id) {
    try {
      const response = await projectsAPI.unlike(id)

      // Update cache
      const cacheKey = `project_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.likes = response.likes
        cached.isLiked = false
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        likes: response.likes,
        message: 'Проект удален из избранного'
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
  // COMMENTS
  // ===========================

  async getComments(projectId, params = {}) {
    try {
      const response = await projectsAPI.getComments(projectId, params)

      return {
        success: true,
        comments: response.comments,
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

  async addComment(projectId, commentData) {
    try {
      if (!commentData.content || commentData.content.trim().length === 0) {
        return {
          success: false,
          error: 'Комментарий не может быть пустым'
        }
      }

      const response = await projectsAPI.addComment(projectId, commentData)

      return {
        success: true,
        comment: response.comment,
        message: 'Комментарий добавлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteComment(projectId, commentId) {
    try {
      await projectsAPI.deleteComment(projectId, commentId)

      return {
        success: true,
        message: 'Комментарий удален'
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
  // TEAM MANAGEMENT
  // ===========================

  async addTeamMember(projectId, userId, role = 'member') {
    try {
      const response = await projectsAPI.addTeamMember(projectId, userId, role)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

      return {
        success: true,
        team: response.team,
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

  async removeTeamMember(projectId, userId) {
    try {
      await projectsAPI.removeTeamMember(projectId, userId)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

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

  async updateTeamMemberRole(projectId, userId, role) {
    try {
      const response = await projectsAPI.updateTeamMemberRole(projectId, userId, role)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

      return {
        success: true,
        team: response.team,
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

  // ===========================
  // MILESTONES
  // ===========================

  async addMilestone(projectId, milestoneData) {
    try {
      const validation = this.validateMilestone(milestoneData)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await projectsAPI.addMilestone(projectId, milestoneData)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

      return {
        success: true,
        milestone: response.milestone,
        message: 'Milestone добавлен'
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

  async updateMilestone(projectId, milestoneId, milestoneData) {
    try {
      const response = await projectsAPI.updateMilestone(projectId, milestoneId, milestoneData)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

      return {
        success: true,
        milestone: response.milestone,
        message: 'Milestone обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteMilestone(projectId, milestoneId) {
    try {
      await projectsAPI.deleteMilestone(projectId, milestoneId)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

      return {
        success: true,
        message: 'Milestone удален'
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
  // STATUS MANAGEMENT
  // ===========================

  async updateStatus(projectId, status) {
    try {
      const validStatuses = ['draft', 'active', 'completed', 'archived', 'cancelled']
      
      if (!validStatuses.includes(status)) {
        return {
          success: false,
          error: 'Недопустимый статус проекта'
        }
      }

      const response = await projectsAPI.updateStatus(projectId, status)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)
      this.clearCache()

      return {
        success: true,
        project: response.project,
        message: 'Статус проекта обновлен'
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
  // FILE UPLOAD
  // ===========================

  async uploadImage(projectId, imageFile) {
    try {
      if (!imageFile) {
        return {
          success: false,
          error: 'Файл изображения не выбран'
        }
      }

      // Validate file
      const validation = this.validateImageFile(imageFile)
      if (!validation.isValid) {
        return {
          success: false,
          error: validation.error
        }
      }

      const response = await projectsAPI.uploadImage(projectId, imageFile)

      // Clear cache
      this.removeFromCache(`project_${projectId}`)

      return {
        success: true,
        imageUrl: response.imageUrl,
        message: 'Изображение загружено'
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
  // ANALYTICS
  // ===========================

  async getAnalytics(projectId) {
    try {
      const response = await projectsAPI.getAnalytics(projectId)

      return {
        success: true,
        analytics: response.analytics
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

  validateProjectData(data, isUpdate = false) {
    const errors = {}

    if (!isUpdate || data.title !== undefined) {
      if (!data.title || data.title.trim().length === 0) {
        errors.title = 'Название проекта обязательно'
      } else if (data.title.length < 3) {
        errors.title = 'Название должно содержать минимум 3 символа'
      } else if (data.title.length > 100) {
        errors.title = 'Название не должно превышать 100 символов'
      }
    }

    if (!isUpdate || data.description !== undefined) {
      if (!data.description || data.description.trim().length === 0) {
        errors.description = 'Описание проекта обязательно'
      } else if (data.description.length < 20) {
        errors.description = 'Описание должно содержать минимум 20 символов'
      } else if (data.description.length > 5000) {
        errors.description = 'Описание не должно превышать 5000 символов'
      }
    }

    if (!isUpdate || data.category !== undefined) {
      if (!data.category) {
        errors.category = 'Категория проекта обязательна'
      }
    }

    if (data.tags) {
      if (!Array.isArray(data.tags)) {
        errors.tags = 'Теги должны быть массивом'
      } else if (data.tags.length > 10) {
        errors.tags = 'Максимум 10 тегов'
      }
    }

    if (data.startDate && data.endDate) {
      const start = new Date(data.startDate)
      const end = new Date(data.endDate)
      
      if (end < start) {
        errors.endDate = 'Дата окончания должна быть позже даты начала'
      }
    }

    if (data.budget !== undefined) {
      if (typeof data.budget !== 'number' || data.budget < 0) {
        errors.budget = 'Бюджет должен быть положительным числом'
      }
    }

    if (data.teamSize !== undefined) {
      if (typeof data.teamSize !== 'number' || data.teamSize < 1) {
        errors.teamSize = 'Размер команды должен быть минимум 1'
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }

  validateMilestone(data) {
    const errors = {}

    if (!data.title || data.title.trim().length === 0) {
      errors.title = 'Название milestone обязательно'
    } else if (data.title.length > 100) {
      errors.title = 'Название не должно превышать 100 символов'
    }

    if (data.description && data.description.length > 500) {
      errors.description = 'Описание не должно превышать 500 символов'
    }

    if (!data.dueDate) {
      errors.dueDate = 'Дата завершения обязательна'
    } else {
      const dueDate = new Date(data.dueDate)
      if (dueDate < new Date()) {
        errors.dueDate = 'Дата завершения должна быть в будущем'
      }
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
    }
  }

  validateImageFile(file) {
    const maxSize = 5 * 1024 * 1024 // 5MB
    const allowedTypes = ['image/jpeg', 'image/jpg', 'image/png', 'image/webp', 'image/gif']

    if (file.size > maxSize) {
      return {
        isValid: false,
        error: 'Размер файла не должен превышать 5MB'
      }
    }

    if (!allowedTypes.includes(file.type)) {
      return {
        isValid: false,
        error: 'Допустимые форматы: JPEG, PNG, WebP, GIF'
      }
    }

    return {
      isValid: true
    }
  }

  // ===========================
  // CACHE MANAGEMENT
  // ===========================

  getFromCache(key) {
    const cached = this.cache.get(key)
    if (!cached) return null

    const now = Date.now()
    if (now - cached.timestamp > this.cacheTimeout) {
      this.cache.delete(key)
      return null
    }

    return cached.data
  }

  setCache(key, data) {
    this.cache.set(key, {
      data,
      timestamp: Date.now()
    })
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

  calculateProgress(project) {
    if (!project.milestones || project.milestones.length === 0) {
      return 0
    }

    const completed = project.milestones.filter(m => m.status === 'completed').length
    return Math.round((completed / project.milestones.length) * 100)
  }

  getProjectDuration(project) {
    if (!project.startDate || !project.endDate) return null

    const start = new Date(project.startDate)
    const end = new Date(project.endDate)
    const diffTime = Math.abs(end - start)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return diffDays
  }

  getRemainingDays(project) {
    if (!project.endDate) return null

    const end = new Date(project.endDate)
    const now = new Date()
    const diffTime = end - now
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return diffDays > 0 ? diffDays : 0
  }

  isProjectOverdue(project) {
    if (!project.endDate) return false
    return new Date(project.endDate) < new Date()
  }

  getProjectStatusColor(status) {
    const colors = {
      draft: 'gray',
      active: 'blue',
      completed: 'green',
      archived: 'purple',
      cancelled: 'red'
    }
    return colors[status] || 'gray'
  }

  getProjectStatusLabel(status) {
    const labels = {
      draft: 'Черновик',
      active: 'Активный',
      completed: 'Завершен',
      archived: 'Архивирован',
      cancelled: 'Отменен'
    }
    return labels[status] || status
  }

  formatProjectBudget(budget, currency = 'USD') {
    if (!budget) return 'Не указан'

    const formatter = new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency: currency,
      minimumFractionDigits: 0,
      maximumFractionDigits: 0
    })

    return formatter.format(budget)
  }

  formatProjectDate(date) {
    if (!date) return 'Не указана'

    return new Date(date).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  getTeamMemberRole(project, userId) {
    if (!project.team) return null

    const member = project.team.find(m => m.user._id === userId || m.user.id === userId)
    return member ? member.role : null
  }

  isProjectOwner(project, userId) {
    return project.owner?._id === userId || project.owner?.id === userId
  }

  canEditProject(project, userId) {
    return this.isProjectOwner(project, userId) || 
           ['admin', 'moderator'].includes(this.getTeamMemberRole(project, userId))
  }

  canDeleteProject(project, userId) {
    return this.isProjectOwner(project, userId)
  }

  getCompletedMilestonesCount(project) {
    if (!project.milestones) return 0
    return project.milestones.filter(m => m.status === 'completed').length
  }

  getActiveMilestonesCount(project) {
    if (!project.milestones) return 0
    return project.milestones.filter(m => m.status === 'active').length
  }

  getOverdueMilestonesCount(project) {
    if (!project.milestones) return 0
    const now = new Date()
    return project.milestones.filter(m => 
      m.status !== 'completed' && new Date(m.dueDate) < now
    ).length
  }

  sortProjectsByPopularity(projects) {
    return [...projects].sort((a, b) => {
      const scoreA = (a.likes || 0) + (a.views || 0) * 0.1 + (a.comments || 0) * 2
      const scoreB = (b.likes || 0) + (b.views || 0) * 0.1 + (b.comments || 0) * 2
      return scoreB - scoreA
    })
  }

  sortProjectsByDate(projects, order = 'desc') {
    return [...projects].sort((a, b) => {
      const dateA = new Date(a.createdAt)
      const dateB = new Date(b.createdAt)
      return order === 'desc' ? dateB - dateA : dateA - dateB
    })
  }

  filterProjectsByStatus(projects, status) {
    return projects.filter(p => p.status === status)
  }

  filterProjectsByCategory(projects, category) {
    return projects.filter(p => p.category === category)
  }

  filterProjectsByTags(projects, tags) {
    return projects.filter(p => 
      tags.some(tag => p.tags?.includes(tag))
    )
  }

  searchProjectsLocally(projects, query) {
    const lowerQuery = query.toLowerCase()
    return projects.filter(p => 
      p.title.toLowerCase().includes(lowerQuery) ||
      p.description.toLowerCase().includes(lowerQuery) ||
      p.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    )
  }

  groupProjectsByCategory(projects) {
    return projects.reduce((groups, project) => {
      const category = project.category || 'Uncategorized'
      if (!groups[category]) {
        groups[category] = []
      }
      groups[category].push(project)
      return groups
    }, {})
  }

  groupProjectsByStatus(projects) {
    return projects.reduce((groups, project) => {
      const status = project.status || 'draft'
      if (!groups[status]) {
        groups[status] = []
      }
      groups[status].push(project)
      return groups
    }, {})
  }

  calculateProjectHealth(project) {
    let score = 100
    const issues = []

    // Check overdue milestones
    const overdueMilestones = this.getOverdueMilestonesCount(project)
    if (overdueMilestones > 0) {
      score -= overdueMilestones * 10
      issues.push(`${overdueMilestones} просроченных milestone`)
    }

    // Check if project is overdue
    if (this.isProjectOverdue(project)) {
      score -= 20
      issues.push('Проект просрочен')
    }

    // Check team activity
    if (project.lastActivity) {
      const daysSinceActivity = Math.floor(
        (Date.now() - new Date(project.lastActivity)) / (1000 * 60 * 60 * 24)
      )
      if (daysSinceActivity > 30) {
        score -= 15
        issues.push('Нет активности более 30 дней')
      } else if (daysSinceActivity > 14) {
        score -= 10
        issues.push('Нет активности более 14 дней')
      }
    }

    // Check progress
    const progress = this.calculateProgress(project)
    if (progress === 0 && project.status === 'active') {
      score -= 10
      issues.push('Нет прогресса')
    }

    score = Math.max(0, Math.min(100, score))

    let health = 'excellent'
    if (score < 50) health = 'critical'
    else if (score < 70) health = 'poor'
    else if (score < 85) health = 'good'

    return {
      score,
      health,
      issues
    }
  }

  generateProjectSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^a-zа-я0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  estimateProjectDuration(milestones) {
    if (!milestones || milestones.length === 0) return 0

    const dates = milestones
      .filter(m => m.dueDate)
      .map(m => new Date(m.dueDate))

    if (dates.length === 0) return 0

    const earliest = new Date(Math.min(...dates))
    const latest = new Date(Math.max(...dates))
    
    const diffTime = Math.abs(latest - earliest)
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))

    return diffDays
  }

  getProjectTags(project) {
    return project.tags || []
  }

  addProjectTag(project, tag) {
    if (!project.tags) project.tags = []
    if (!project.tags.includes(tag)) {
      project.tags.push(tag)
    }
    return project.tags
  }

  removeProjectTag(project, tag) {
    if (!project.tags) return []
    project.tags = project.tags.filter(t => t !== tag)
    return project.tags
  }

  getProjectTeamSize(project) {
    return project.team?.length || 0
  }

  getProjectLikesCount(project) {
    return project.likes || 0
  }

  getProjectViewsCount(project) {
    return project.views || 0
  }

  getProjectCommentsCount(project) {
    return project.commentsCount || project.comments?.length || 0
  }

  isProjectLiked(project, userId) {
    return project.isLiked || false
  }

  exportProjectToJSON(project) {
    return JSON.stringify(project, null, 2)
  }

  exportProjectToCSV(projects) {
    if (!projects || projects.length === 0) return ''

    const headers = ['Title', 'Category', 'Status', 'Created', 'Likes', 'Views', 'Comments']
    const rows = projects.map(p => [
      p.title,
      p.category,
      p.status,
      this.formatProjectDate(p.createdAt),
      p.likes || 0,
      p.views || 0,
      p.commentsCount || 0
    ])

    const csv = [
      headers.join(','),
      ...rows.map(row => row.join(','))
    ].join('\n')

    return csv
  }

  // ===========================
  // STATISTICS
  // ===========================

  getProjectStats(project) {
    return {
      progress: this.calculateProgress(project),
      duration: this.getProjectDuration(project),
      remainingDays: this.getRemainingDays(project),
      teamSize: this.getProjectTeamSize(project),
      likes: this.getProjectLikesCount(project),
      views: this.getProjectViewsCount(project),
      comments: this.getProjectCommentsCount(project),
      milestonesTotal: project.milestones?.length || 0,
      milestonesCompleted: this.getCompletedMilestonesCount(project),
      milestonesActive: this.getActiveMilestonesCount(project),
      milestonesOverdue: this.getOverdueMilestonesCount(project),
      health: this.calculateProjectHealth(project),
      isOverdue: this.isProjectOverdue(project)
    }
  }

  getPortfolioStats(projects) {
    const total = projects.length
    const active = projects.filter(p => p.status === 'active').length
    const completed = projects.filter(p => p.status === 'completed').length
    const draft = projects.filter(p => p.status === 'draft').length

    const totalLikes = projects.reduce((sum, p) => sum + (p.likes || 0), 0)
    const totalViews = projects.reduce((sum, p) => sum + (p.views || 0), 0)
    const totalComments = projects.reduce((sum, p) => sum + (p.commentsCount || 0), 0)

    const categories = [...new Set(projects.map(p => p.category))].length
    const tags = [...new Set(projects.flatMap(p => p.tags || []))].length

    return {
      total,
      active,
      completed,
      draft,
      totalLikes,
      totalViews,
      totalComments,
      categories,
      tags,
      averageLikes: total > 0 ? Math.round(totalLikes / total) : 0,
      averageViews: total > 0 ? Math.round(totalViews / total) : 0,
      completionRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  }

  // ===========================
  // COLLABORATION
  // ===========================

  async inviteCollaborator(projectId, email, role = 'member', message = '') {
    try {
      const response = await api.post(`/projects/${projectId}/invite`, {
        email,
        role,
        message
      })

      return {
        success: true,
        invitation: response.data.invitation,
        message: 'Приглашение отправлено'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async acceptInvitation(invitationId) {
    try {
      const response = await api.post(`/projects/invitations/${invitationId}/accept`)

      return {
        success: true,
        project: response.data.project,
        message: 'Вы присоединились к проекту'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async declineInvitation(invitationId) {
    try {
      await api.post(`/projects/invitations/${invitationId}/decline`)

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

  // ===========================
  // TEMPLATES
  // ===========================

  getProjectTemplate(type) {
    const templates = {
      web: {
        title: '',
        description: '',
        category: 'Web Development',
        tags: ['web', 'development'],
        milestones: [
          { title: 'Планирование', description: 'Определение требований и архитектуры' },
          { title: 'Дизайн', description: 'Создание UI/UX дизайна' },
          { title: 'Разработка', description: 'Написание кода' },
          { title: 'Тестирование', description: 'Тестирование и отладка' },
          { title: 'Запуск', description: 'Деплой и запуск проекта' }
        ]
      },
      mobile: {
        title: '',
        description: '',
        category: 'Mobile Development',
        tags: ['mobile', 'app'],
        milestones: [
          { title: 'Концепция', description: 'Идея и концепция приложения' },
          { title: 'Прототип', description: 'Создание прототипа' },
          { title: 'Разработка MVP', description: 'Минимальный жизнеспособный продукт' },
          { title: 'Тестирование', description: 'Beta-тестирование' },
          { title: 'Релиз', description: 'Публикация в сторах' }
        ]
      },
      design: {
        title: '',
        description: '',
        category: 'Design',
        tags: ['design', 'ui', 'ux'],
        milestones: [
          { title: 'Исследование', description: 'Анализ аудитории и конкурентов' },
          { title: 'Вайрфреймы', description: 'Создание каркасов' },
          { title: 'Дизайн', description: 'Визуальный дизайн' },
          { title: 'Прототип', description: 'Интерактивный прототип' },
          { title: 'Передача', description: 'Передача разработчикам' }
        ]
      },
      marketing: {
        title: '',
        description: '',
        category: 'Marketing',
        tags: ['marketing', 'campaign'],
        milestones: [
          { title: 'Стратегия', description: 'Разработка маркетинговой стратегии' },
          { title: 'Контент', description: 'Создание контента' },
          { title: 'Запуск', description: 'Запуск кампании' },
          { title: 'Оптимизация', description: 'Анализ и оптимизация' },
          { title: 'Отчет', description: 'Финальный отчет' }
        ]
      },
      research: {
        title: '',
        description: '',
        category: 'Research',
        tags: ['research', 'analysis'],
        milestones: [
          { title: 'Гипотеза', description: 'Формулирование гипотезы' },
          { title: 'Методология', description: 'Выбор методов исследования' },
          { title: 'Сбор данных', description: 'Сбор и анализ данных' },
          { title: 'Анализ', description: 'Анализ результатов' },
          { title: 'Публикация', description: 'Публикация результатов' }
        ]
      }
    }

    return templates[type] || templates.web
  }

  createFromTemplate(templateType, customData = {}) {
    const template = this.getProjectTemplate(templateType)
    return {
      ...template,
      ...customData
    }
  }

  // ===========================
  // IMPORT / EXPORT
  // ===========================

  async importProject(projectData) {
    try {
      const validation = this.validateProjectData(projectData)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Невалидные данные проекта',
          errors: validation.errors
        }
      }

      return await this.createProject(projectData)
    } catch (error) {
      return {
        success: false,
        error: 'Ошибка импорта проекта'
      }
    }
  }

  async exportProject(projectId, format = 'json') {
    try {
      const result = await this.getProjectById(projectId)
      if (!result.success) {
        return result
      }

      const project = result.project

      let exportData
      switch (format) {
        case 'json':
          exportData = this.exportProjectToJSON(project)
          break
        case 'csv':
          exportData = this.exportProjectToCSV([project])
          break
        default:
          exportData = this.exportProjectToJSON(project)
      }

      return {
        success: true,
        data: exportData,
        format
      }
    } catch (error) {
      return {
        success: false,
        error: 'Ошибка экспорта проекта'
      }
    }
  }

  // ===========================
  // NOTIFICATIONS
  // ===========================

  async toggleNotifications(projectId, enabled) {
    try {
      const response = await api.put(`/projects/${projectId}/notifications`, {
        enabled
      })

      return {
        success: true,
        message: enabled 
          ? 'Уведомления включены' 
          : 'Уведомления отключены'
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
  // BOOKMARKS
  // ===========================

  async bookmarkProject(projectId) {
    try {
      const response = await api.post(`/projects/${projectId}/bookmark`)

      return {
        success: true,
        message: 'Проект добавлен в закладки'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async unbookmarkProject(projectId) {
    try {
      await api.delete(`/projects/${projectId}/bookmark`)

      return {
        success: true,
        message: 'Проект удален из закладок'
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
  // SHARE
  // ===========================

  generateShareUrl(project) {
    const baseUrl = window.location.origin
    return `${baseUrl}/projects/${project._id || project.id}`
  }

  generateShareText(project) {
    return `Посмотрите проект "${project.title}" на нашей платформе!`
  }

  shareOnTwitter(project) {
    const url = this.generateShareUrl(project)
    const text = this.generateShareText(project)
    const twitterUrl = `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`
    window.open(twitterUrl, '_blank', 'width=600,height=400')
  }

  shareOnFacebook(project) {
    const url = this.generateShareUrl(project)
    const facebookUrl = `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`
    window.open(facebookUrl, '_blank', 'width=600,height=400')
  }

  shareOnLinkedIn(project) {
    const url = this.generateShareUrl(project)
    const linkedInUrl = `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`
    window.open(linkedInUrl, '_blank', 'width=600,height=400')
  }

  async copyShareLink(project) {
    const url = this.generateShareUrl(project)
    try {
      await navigator.clipboard.writeText(url)
      return {
        success: true,
        message: 'Ссылка скопирована в буфер обмена'
      }
    } catch (error) {
      return {
        success: false,
        error: 'Не удалось скопировать ссылку'
      }
    }
  }
}

// ===========================
// CREATE AND EXPORT INSTANCE
// ===========================

const projectService = new ProjectService()

export default projectService

// ===========================
// NAMED EXPORTS
// ===========================

export {
  projectService,
  ProjectService
}

// ===========================
// HELPER FUNCTIONS
// ===========================

export const getProjectIcon = (category) => {
  const icons = {
    'Web Development': '🌐',
    'Mobile Development': '📱',
    'Design': '🎨',
    'Marketing': '📈',
    'Research': '🔬',
    'AI/ML': '🤖',
    'Blockchain': '⛓️',
    'IoT': '📡',
    'Gaming': '🎮',
    'Education': '📚'
  }
  return icons[category] || '📁'
}

export const getProjectPriorityColor = (priority) => {
  const colors = {
    low: 'green',
    medium: 'yellow',
    high: 'orange',
    critical: 'red'
  }
  return colors[priority] || 'gray'
}

export const formatTeamMemberRole = (role) => {
  const roles = {
    owner: 'Владелец',
    admin: 'Администратор',
    moderator: 'Модератор',
    developer: 'Разработчик',
    designer: 'Дизайнер',
    member: 'Участник'
  }
  return roles[role] || role
}

export const calculateProjectScore = (project) => {
  const likes = project.likes || 0
  const views = project.views || 0
  const comments = project.commentsCount || 0
  const teamSize = project.team?.length || 1

  return (
    likes * 5 +
    views * 0.1 +
    comments * 3 +
    teamSize * 2
  )
}

export const getTrendingScore = (project) => {
  const now = Date.now()
  const createdAt = new Date(project.createdAt).getTime()
  const ageInDays = (now - createdAt) / (1000 * 60 * 60 * 24)
  
  // More recent projects get higher scores
  const ageMultiplier = Math.max(0, 1 - (ageInDays / 30))
  
  const baseScore = calculateProjectScore(project)
  return baseScore * (1 + ageMultiplier)
}

export const formatProjectVisibility = (visibility) => {
  const labels = {
    public: 'Публичный',
    private: 'Приватный',
    unlisted: 'По ссылке'
  }
  return labels[visibility] || visibility
}

export const getProjectCompletionMessage = (progress) => {
  if (progress === 0) return 'Проект только начинается'
  if (progress < 25) return 'Начальная стадия'
  if (progress < 50) return 'В процессе разработки'
  if (progress < 75) return 'Больше половины пути'
  if (progress < 100) return 'Почти готово'
  return 'Проект завершен!'
}

export const getProjectHealthMessage = (health) => {
  const messages = {
    excellent: { text: 'Отличное состояние', color: 'green', icon: '✅' },
    good: { text: 'Хорошее состояние', color: 'blue', icon: '👍' },
    poor: { text: 'Требуется внимание', color: 'orange', icon: '⚠️' },
    critical: { text: 'Критическое состояние', color: 'red', icon: '🚨' }
  }
  return messages[health] || messages.good
}

export const validateProjectUrl = (url) => {
  try {
    new URL(url)
    return true
  } catch {
    return false
  }
}

export const extractDomainFromUrl = (url) => {
  try {
    const urlObj = new URL(url)
    return urlObj.hostname
  } catch {
    return null
  }
}

export const generateProjectColor = (projectId) => {
  const colors = [
    '#FF6B6B', '#4ECDC4', '#45B7D1', '#FFA07A',
    '#98D8C8', '#F7DC6F', '#BB8FCE', '#85C1E2',
    '#F8B739', '#52B788', '#E76F51', '#2A9D8F'
  ]
  
  const index = projectId ? 
    parseInt(projectId.slice(-2), 16) % colors.length :
    Math.floor(Math.random() * colors.length)
  
  return colors[index]
}

export const getProjectInitials = (title) => {
  if (!title) return 'P'
  
  const words = title.trim().split(' ')
  if (words.length === 1) {
    return words[0].substring(0, 2).toUpperCase()
  }
  
  return words
    .slice(0, 2)
    .map(word => word[0])
    .join('')
    .toUpperCase()
}

export const isProjectFresh = (project) => {
  const createdAt = new Date(project.createdAt)
  const daysSinceCreation = (Date.now() - createdAt) / (1000 * 60 * 60 * 24)
  return daysSinceCreation <= 7
}

export const isProjectTrending = (project) => {
  const score = getTrendingScore(project)
  return score > 50 // Threshold for trending
}

export const getProjectAgeLabel = (createdAt) => {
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

export const getMilestoneStatusIcon = (status) => {
  const icons = {
    pending: '⏳',
    active: '🚀',
    completed: '✅',
    cancelled: '❌',
    delayed: '⚠️'
  }
  return icons[status] || '📌'
}

export const getMilestoneStatusColor = (status) => {
  const colors = {
    pending: 'gray',
    active: 'blue',
    completed: 'green',
    cancelled: 'red',
    delayed: 'orange'
  }
  return colors[status] || 'gray'
}

export const sortMilestonesByDate = (milestones, order = 'asc') => {
  return [...milestones].sort((a, b) => {
    const dateA = new Date(a.dueDate)
    const dateB = new Date(b.dueDate)
    return order === 'asc' ? dateA - dateB : dateB - dateA
  })
}

export const getNextMilestone = (project) => {
  if (!project.milestones || project.milestones.length === 0) return null
  
  const activeMilestones = project.milestones
    .filter(m => m.status !== 'completed' && m.status !== 'cancelled')
    .sort((a, b) => new Date(a.dueDate) - new Date(b.dueDate))
  
  return activeMilestones[0] || null
}

export const getUpcomingMilestones = (project, days = 7) => {
  if (!project.milestones) return []
  
  const now = new Date()
  const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
  
  return project.milestones.filter(m => {
    const dueDate = new Date(m.dueDate)
    return m.status !== 'completed' && 
           m.status !== 'cancelled' &&
           dueDate >= now && 
           dueDate <= futureDate
  })
}

export const calculateMilestoneProgress = (milestone) => {
  if (!milestone.tasks || milestone.tasks.length === 0) return 0
  
  const completed = milestone.tasks.filter(t => t.completed).length
  return Math.round((completed / milestone.tasks.length) * 100)
}

export const isMilestoneOverdue = (milestone) => {
  if (milestone.status === 'completed' || milestone.status === 'cancelled') {
    return false
  }
  return new Date(milestone.dueDate) < new Date()
}

export const getDaysUntilMilestone = (milestone) => {
  const dueDate = new Date(milestone.dueDate)
  const now = new Date()
  const diffTime = dueDate - now
  const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
  return diffDays
}

export const formatMilestoneDeadline = (milestone) => {
  const days = getDaysUntilMilestone(milestone)
  
  if (days < 0) {
    return `Просрочен на ${Math.abs(days)} ${Math.abs(days) === 1 ? 'день' : 'дней'}`
  } else if (days === 0) {
    return 'Сегодня'
  } else if (days === 1) {
    return 'Завтра'
  } else if (days <= 7) {
    return `Через ${days} ${days === 1 ? 'день' : 'дней'}`
  } else {
    return new Date(milestone.dueDate).toLocaleDateString('ru-RU')
  }
}

export const getProjectPriority = (project) => {
  const health = projectService.calculateProjectHealth(project)
  const remainingDays = projectService.getRemainingDays(project)
  
  if (health.health === 'critical') return 'critical'
  if (remainingDays !== null && remainingDays <= 7) return 'high'
  if (health.health === 'poor') return 'high'
  if (remainingDays !== null && remainingDays <= 30) return 'medium'
  
  return 'low'
}

export const getRecommendedActions = (project) => {
  const actions = []
  const health = projectService.calculateProjectHealth(project)
  const overdueMilestones = projectService.getOverdueMilestonesCount(project)
  const remainingDays = projectService.getRemainingDays(project)
  
  if (overdueMilestones > 0) {
    actions.push({
      type: 'warning',
      message: `Обновите ${overdueMilestones} просроченных milestone`,
      action: 'viewMilestones'
    })
  }
  
  if (remainingDays !== null && remainingDays <= 7) {
    actions.push({
      type: 'urgent',
      message: `До дедлайна осталось ${remainingDays} дней`,
      action: 'reviewDeadline'
    })
  }
  
  if (health.health === 'critical' || health.health === 'poor') {
    actions.push({
      type: 'warning',
      message: 'Требуется внимание к состоянию проекта',
      action: 'reviewHealth'
    })
  }
  
  if (project.team && project.team.length < 2) {
    actions.push({
      type: 'info',
      message: 'Пригласите участников в команду',
      action: 'inviteMembers'
    })
  }
  
  if (!project.milestones || project.milestones.length === 0) {
    actions.push({
      type: 'info',
      message: 'Добавьте milestones для отслеживания прогресса',
      action: 'addMilestones'
    })
  }
  
  return actions
}

export const calculateEstimatedCompletion = (project) => {
  if (!project.milestones || project.milestones.length === 0) {
    return null
  }
  
  const activeMilestones = project.milestones.filter(
    m => m.status !== 'completed' && m.status !== 'cancelled'
  )
  
  if (activeMilestones.length === 0) {
    return new Date() // Already completed
  }
  
  const latestDueDate = Math.max(
    ...activeMilestones.map(m => new Date(m.dueDate).getTime())
  )
  
  return new Date(latestDueDate)
}

export const getProjectTimeline = (project) => {
  if (!project.milestones || project.milestones.length === 0) {
    return []
  }
  
  const timeline = []
  
  // Add project start
  timeline.push({
    date: project.startDate || project.createdAt,
    type: 'start',
    title: 'Начало проекта',
    description: 'Проект создан'
  })
  
  // Add milestones
  project.milestones.forEach(milestone => {
    timeline.push({
      date: milestone.dueDate,
      type: 'milestone',
      title: milestone.title,
      description: milestone.description,
      status: milestone.status
    })
  })
  
  // Add project end if exists
  if (project.endDate) {
    timeline.push({
      date: project.endDate,
      type: 'end',
      title: 'Завершение проекта',
      description: 'Планируемая дата завершения'
    })
  }
  
  // Sort by date
  timeline.sort((a, b) => new Date(a.date) - new Date(b.date))
  
  return timeline
}

export const generateProjectReport = (project) => {
  const stats = projectService.getProjectStats(project)
  const health = stats.health
  const actions = getRecommendedActions(project)
  
  return {
    project: {
      id: project._id || project.id,
      title: project.title,
      status: project.status,
      category: project.category
    },
    stats,
    health,
    actions,
    summary: {
      overallProgress: stats.progress,
      timeRemaining: stats.remainingDays,
      teamSize: stats.teamSize,
      engagement: {
        likes: stats.likes,
        views: stats.views,
        comments: stats.comments
      }
    },
    milestones: {
      total: stats.milestonesTotal,
      completed: stats.milestonesCompleted,
      active: stats.milestonesActive,
      overdue: stats.milestonesOverdue
    },
    generatedAt: new Date().toISOString()
  }
}

export const compareProjects = (project1, project2) => {
  return {
    titles: {
      project1: project1.title,
      project2: project2.title
    },
    progress: {
      project1: projectService.calculateProgress(project1),
      project2: projectService.calculateProgress(project2)
    },
    likes: {
      project1: project1.likes || 0,
      project2: project2.likes || 0
    },
    views: {
      project1: project1.views || 0,
      project2: project2.views || 0
    },
    teamSize: {
      project1: project1.team?.length || 0,
      project2: project2.team?.length || 0
    },
    milestones: {
      project1: project1.milestones?.length || 0,
      project2: project2.milestones?.length || 0
    },
    age: {
      project1: getProjectAgeLabel(project1.createdAt),
      project2: getProjectAgeLabel(project2.createdAt)
    }
  }
}

export const filterProjectsByDateRange = (projects, startDate, endDate) => {
  const start = new Date(startDate)
  const end = new Date(endDate)
  
  return projects.filter(project => {
    const created = new Date(project.createdAt)
    return created >= start && created <= end
  })
}

export const getProjectsByTeamSize = (projects, minSize, maxSize) => {
  return projects.filter(project => {
    const teamSize = project.team?.length || 0
    return teamSize >= minSize && teamSize <= maxSize
  })
}

export const getProjectsByProgress = (projects, minProgress, maxProgress) => {
  return projects.filter(project => {
    const progress = projectService.calculateProgress(project)
    return progress >= minProgress && progress <= maxProgress
  })
}

export const getMostPopularProjects = (projects, limit = 10) => {
  return [...projects]
    .sort((a, b) => calculateProjectScore(b) - calculateProjectScore(a))
    .slice(0, limit)
}

export const getRecentlyUpdatedProjects = (projects, limit = 10) => {
  return [...projects]
    .sort((a, b) => {
      const dateA = new Date(a.updatedAt || a.createdAt)
      const dateB = new Date(b.updatedAt || b.createdAt)
      return dateB - dateA
    })
    .slice(0, limit)
}

export const getSimilarProjects = (project, allProjects, limit = 5) => {
  // Calculate similarity based on tags and category
  const similarities = allProjects
    .filter(p => p._id !== project._id && p.id !== project.id)
    .map(p => {
      let score = 0
      
      // Same category
      if (p.category === project.category) {
        score += 10
      }
      
      // Common tags
      const commonTags = (p.tags || []).filter(tag => 
        (project.tags || []).includes(tag)
      )
      score += commonTags.length * 5
      
      // Similar team size
      const teamSizeDiff = Math.abs(
        (p.team?.length || 0) - (project.team?.length || 0)
      )
      if (teamSizeDiff <= 2) {
        score += 3
      }
      
      return { project: p, score }
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
  
  return similarities.map(s => s.project)
}

export const getProjectInsights = (project) => {
  const insights = []
  
  const progress = projectService.calculateProgress(project)
  const health = projectService.calculateProjectHealth(project)
  const remainingDays = projectService.getRemainingDays(project)
  const teamSize = project.team?.length || 0
  
  // Progress insights
  if (progress === 0 && project.status === 'active') {
    insights.push({
      type: 'warning',
      category: 'progress',
      message: 'Проект активен, но прогресс отсутствует'
    })
  } else if (progress >= 75) {
    insights.push({
      type: 'success',
      category: 'progress',
      message: 'Проект близок к завершению!'
    })
  }
  
  // Health insights
  if (health.health === 'critical' || health.health === 'poor') {
    insights.push({
      type: 'warning',
      category: 'health',
      message: `Состояние проекта требует внимания: ${health.issues.join(', ')}`
    })
  } else if (health.health === 'excellent') {
    insights.push({
      type: 'success',
      category: 'health',
      message: 'Проект в отличном состоянии!'
    })
  }
  
  // Timeline insights
  if (remainingDays !== null) {
    if (remainingDays <= 7 && progress < 80) {
      insights.push({
        type: 'urgent',
        category: 'timeline',
        message: 'До дедлайна осталось мало времени, а прогресс низкий'
      })
    } else if (remainingDays > 30 && progress > 50) {
      insights.push({
        type: 'info',
        category: 'timeline',
        message: 'Проект опережает график!'
      })
    }
  }
  
  // Team insights
  if (teamSize === 1) {
    insights.push({
      type: 'info',
      category: 'team',
      message: 'Работаете в одиночку. Подумайте о приглашении участников.'
    })
  } else if (teamSize > 5 && project.status === 'draft') {
    insights.push({
      type: 'info',
      category: 'team',
      message: 'Большая команда собрана. Время начать проект!'
    })
  }
  
  // Engagement insights
  const likes = project.likes || 0
  const views = project.views || 0
  
  if (views > 100 && likes < 5) {
    insights.push({
      type: 'info',
      category: 'engagement',
      message: 'Много просмотров, но мало лайков. Возможно, стоит улучшить описание.'
    })
  } else if (likes > 50) {
    insights.push({
      type: 'success',
      category: 'engagement',
      message: 'Проект получает отличные отзывы!'
    })
  }
  
  return insights
}

export const validateProjectSchedule = (project) => {
  const errors = []
  
  if (!project.startDate) {
    errors.push('Не указана дата начала проекта')
  }
  
  if (!project.endDate) {
    errors.push('Не указана дата окончания проекта')
  }
  
  if (project.startDate && project.endDate) {
    if (new Date(project.endDate) < new Date(project.startDate)) {
      errors.push('Дата окончания раньше даты начала')
    }
  }
  
  if (project.milestones && project.milestones.length > 0) {
    project.milestones.forEach((milestone, index) => {
      if (!milestone.dueDate) {
        errors.push(`Milestone "${milestone.title}" не имеет даты завершения`)
      }
      
      if (project.startDate && milestone.dueDate) {
        if (new Date(milestone.dueDate) < new Date(project.startDate)) {
          errors.push(`Milestone "${milestone.title}" запланирован до начала проекта`)
        }
      }
      
      if (project.endDate && milestone.dueDate) {
        if (new Date(milestone.dueDate) > new Date(project.endDate)) {
          errors.push(`Milestone "${milestone.title}" запланирован после окончания проекта`)
        }
      }
    })
  }
  
  return {
    isValid: errors.length === 0,
    errors
  }
}

// ===========================
// BATCH OPERATIONS
// ===========================

export const batchUpdateProjects = async (projectIds, updateData) => {
  const results = {
    successful: [],
    failed: []
  }
  
  for (const projectId of projectIds) {
    try {
      const result = await projectService.updateProject(projectId, updateData)
      if (result.success) {
        results.successful.push(projectId)
      } else {
        results.failed.push({ projectId, error: result.error })
      }
    } catch (error) {
      results.failed.push({ projectId, error: error.message })
    }
  }
  
  return results
}

export const batchDeleteProjects = async (projectIds) => {
  const results = {
    successful: [],
        failed: []
  }
  
  for (const projectId of projectIds) {
    try {
      const result = await projectService.deleteProject(projectId)
      if (result.success) {
        results.successful.push(projectId)
      } else {
        results.failed.push({ projectId, error: result.error })
      }
    } catch (error) {
      results.failed.push({ projectId, error: error.message })
    }
  }
  
  return results
}

export const batchChangeStatus = async (projectIds, status) => {
  const results = {
    successful: [],
    failed: []
  }
  
  for (const projectId of projectIds) {
    try {
      const result = await projectService.updateStatus(projectId, status)
      if (result.success) {
        results.successful.push(projectId)
      } else {
        results.failed.push({ projectId, error: result.error })
      }
    } catch (error) {
      results.failed.push({ projectId, error: error.message })
    }
  }
  
  return results
}

// ===========================
// ADVANCED FILTERS
// ===========================

export const applyAdvancedFilters = (projects, filters) => {
  let filtered = [...projects]
  
  // Filter by status
  if (filters.status && filters.status.length > 0) {
    filtered = filtered.filter(p => filters.status.includes(p.status))
  }
  
  // Filter by category
  if (filters.category && filters.category.length > 0) {
    filtered = filtered.filter(p => filters.category.includes(p.category))
  }
  
  // Filter by tags
  if (filters.tags && filters.tags.length > 0) {
    filtered = filtered.filter(p => 
      filters.tags.some(tag => p.tags?.includes(tag))
    )
  }
  
  // Filter by progress range
  if (filters.progressMin !== undefined || filters.progressMax !== undefined) {
    filtered = filtered.filter(p => {
      const progress = projectService.calculateProgress(p)
      const min = filters.progressMin || 0
      const max = filters.progressMax || 100
      return progress >= min && progress <= max
    })
  }
  
  // Filter by team size
  if (filters.teamSizeMin !== undefined || filters.teamSizeMax !== undefined) {
    filtered = filtered.filter(p => {
      const teamSize = p.team?.length || 0
      const min = filters.teamSizeMin || 0
      const max = filters.teamSizeMax || Infinity
      return teamSize >= min && teamSize <= max
    })
  }
  
  // Filter by date range
  if (filters.dateFrom || filters.dateTo) {
    filtered = filtered.filter(p => {
      const created = new Date(p.createdAt)
      const from = filters.dateFrom ? new Date(filters.dateFrom) : new Date(0)
      const to = filters.dateTo ? new Date(filters.dateTo) : new Date()
      return created >= from && created <= to
    })
  }
  
  // Filter by likes range
  if (filters.likesMin !== undefined || filters.likesMax !== undefined) {
    filtered = filtered.filter(p => {
      const likes = p.likes || 0
      const min = filters.likesMin || 0
      const max = filters.likesMax || Infinity
      return likes >= min && likes <= max
    })
  }
  
  // Filter by health status
  if (filters.health && filters.health.length > 0) {
    filtered = filtered.filter(p => {
      const health = projectService.calculateProjectHealth(p)
      return filters.health.includes(health.health)
    })
  }
  
  // Filter by owner
  if (filters.ownerId) {
    filtered = filtered.filter(p => 
      p.owner?._id === filters.ownerId || p.owner?.id === filters.ownerId
    )
  }
  
  // Filter by featured
  if (filters.featured !== undefined) {
    filtered = filtered.filter(p => p.featured === filters.featured)
  }
  
  // Filter by visibility
  if (filters.visibility && filters.visibility.length > 0) {
    filtered = filtered.filter(p => filters.visibility.includes(p.visibility))
  }
  
  // Sort
  if (filters.sortBy) {
    filtered = sortProjects(filtered, filters.sortBy, filters.sortOrder || 'desc')
  }
  
  return filtered
}

export const sortProjects = (projects, sortBy, order = 'desc') => {
  const sorted = [...projects]
  
  const compareValues = (a, b) => {
    if (order === 'asc') {
      return a > b ? 1 : a < b ? -1 : 0
    } else {
      return a > b ? -1 : a < b ? 1 : 0
    }
  }
  
  switch (sortBy) {
    case 'title':
      sorted.sort((a, b) => compareValues(a.title.toLowerCase(), b.title.toLowerCase()))
      break
      
    case 'date':
    case 'createdAt':
      sorted.sort((a, b) => compareValues(
        new Date(a.createdAt).getTime(),
        new Date(b.createdAt).getTime()
      ))
      break
      
    case 'updatedAt':
      sorted.sort((a, b) => compareValues(
        new Date(a.updatedAt || a.createdAt).getTime(),
        new Date(b.updatedAt || b.createdAt).getTime()
      ))
      break
      
    case 'likes':
      sorted.sort((a, b) => compareValues(a.likes || 0, b.likes || 0))
      break
      
    case 'views':
      sorted.sort((a, b) => compareValues(a.views || 0, b.views || 0))
      break
      
    case 'comments':
      sorted.sort((a, b) => compareValues(
        a.commentsCount || 0,
        b.commentsCount || 0
      ))
      break
      
    case 'progress':
      sorted.sort((a, b) => compareValues(
        projectService.calculateProgress(a),
        projectService.calculateProgress(b)
      ))
      break
      
    case 'teamSize':
      sorted.sort((a, b) => compareValues(
        a.team?.length || 0,
        b.team?.length || 0
      ))
      break
      
    case 'popularity':
      sorted.sort((a, b) => compareValues(
        calculateProjectScore(a),
        calculateProjectScore(b)
      ))
      break
      
    case 'trending':
      sorted.sort((a, b) => compareValues(
        getTrendingScore(a),
        getTrendingScore(b)
      ))
      break
      
    case 'health':
      sorted.sort((a, b) => {
        const healthA = projectService.calculateProjectHealth(a)
        const healthB = projectService.calculateProjectHealth(b)
        return compareValues(healthA.score, healthB.score)
      })
      break
      
    default:
      // Default sort by date
      sorted.sort((a, b) => compareValues(
        new Date(a.createdAt).getTime(),
        new Date(b.createdAt).getTime()
      ))
  }
  
  return sorted
}

// ===========================
// AGGREGATION & STATISTICS
// ===========================

export const aggregateProjectData = (projects) => {
  const total = projects.length
  
  if (total === 0) {
    return {
      total: 0,
      byStatus: {},
      byCategory: {},
      averageProgress: 0,
      averageTeamSize: 0,
      totalLikes: 0,
      totalViews: 0,
      totalComments: 0
    }
  }
  
  // Group by status
  const byStatus = projects.reduce((acc, p) => {
    const status = p.status || 'draft'
    acc[status] = (acc[status] || 0) + 1
    return acc
  }, {})
  
  // Group by category
  const byCategory = projects.reduce((acc, p) => {
    const category = p.category || 'Uncategorized'
    acc[category] = (acc[category] || 0) + 1
    return acc
  }, {})
  
  // Calculate averages
  const totalProgress = projects.reduce((sum, p) => 
    sum + projectService.calculateProgress(p), 0
  )
  
  const totalTeamSize = projects.reduce((sum, p) => 
    sum + (p.team?.length || 0), 0
  )
  
  const totalLikes = projects.reduce((sum, p) => sum + (p.likes || 0), 0)
  const totalViews = projects.reduce((sum, p) => sum + (p.views || 0), 0)
  const totalComments = projects.reduce((sum, p) => 
    sum + (p.commentsCount || 0), 0
  )
  
  return {
    total,
    byStatus,
    byCategory,
    averageProgress: Math.round(totalProgress / total),
    averageTeamSize: Math.round(totalTeamSize / total),
    totalLikes,
    totalViews,
    totalComments,
    averageLikes: Math.round(totalLikes / total),
    averageViews: Math.round(totalViews / total),
    averageComments: Math.round(totalComments / total)
  }
}

export const getProjectTrends = (projects, days = 30) => {
  const now = new Date()
  const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
  
  // Projects created in the period
  const recentProjects = projects.filter(p => 
    new Date(p.createdAt) >= startDate
  )
  
  // Group by day
  const byDay = {}
  recentProjects.forEach(p => {
    const day = new Date(p.createdAt).toISOString().split('T')[0]
    byDay[day] = (byDay[day] || 0) + 1
  })
  
  // Calculate trend
  const values = Object.values(byDay)
  const trend = values.length > 1 ? 
    (values[values.length - 1] - values[0]) / values[0] * 100 : 0
  
  return {
    period: days,
    newProjects: recentProjects.length,
    byDay,
    trend: Math.round(trend),
    averagePerDay: Math.round(recentProjects.length / days)
  }
}

export const getTopPerformers = (projects, metric = 'likes', limit = 10) => {
  let sorted = [...projects]
  
  switch (metric) {
    case 'likes':
      sorted.sort((a, b) => (b.likes || 0) - (a.likes || 0))
      break
    case 'views':
      sorted.sort((a, b) => (b.views || 0) - (a.views || 0))
      break
    case 'comments':
      sorted.sort((a, b) => (b.commentsCount || 0) - (a.commentsCount || 0))
      break
    case 'engagement':
      sorted.sort((a, b) => calculateProjectScore(b) - calculateProjectScore(a))
      break
    case 'progress':
      sorted.sort((a, b) => 
        projectService.calculateProgress(b) - projectService.calculateProgress(a)
      )
      break
    default:
      sorted.sort((a, b) => calculateProjectScore(b) - calculateProjectScore(a))
  }
  
  return sorted.slice(0, limit)
}

export const getCategoryDistribution = (projects) => {
  const distribution = projects.reduce((acc, p) => {
    const category = p.category || 'Uncategorized'
    if (!acc[category]) {
      acc[category] = {
        count: 0,
        likes: 0,
        views: 0,
        projects: []
      }
    }
    acc[category].count++
    acc[category].likes += p.likes || 0
    acc[category].views += p.views || 0
    acc[category].projects.push(p._id || p.id)
    return acc
  }, {})
  
  // Calculate percentages
  const total = projects.length
  Object.keys(distribution).forEach(category => {
    distribution[category].percentage = Math.round(
      (distribution[category].count / total) * 100
    )
  })
  
  return distribution
}

export const getTagsCloud = (projects, minCount = 1) => {
  const tagsCount = {}
  
  projects.forEach(p => {
    if (p.tags) {
      p.tags.forEach(tag => {
        tagsCount[tag] = (tagsCount[tag] || 0) + 1
      })
    }
  })
  
  // Filter by minimum count
  const filtered = Object.entries(tagsCount)
    .filter(([tag, count]) => count >= minCount)
    .map(([tag, count]) => ({
      tag,
      count,
      weight: count / projects.length
    }))
    .sort((a, b) => b.count - a.count)
  
  return filtered
}

// ===========================
// SEARCH UTILITIES
// ===========================

export const highlightSearchTerm = (text, searchTerm) => {
  if (!searchTerm || !text) return text
  
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

export const getSearchSuggestions = (projects, query, limit = 5) => {
  if (!query || query.length < 2) return []
  
  const lowerQuery = query.toLowerCase()
  const suggestions = new Set()
  
  projects.forEach(project => {
    // Check title
    if (project.title.toLowerCase().includes(lowerQuery)) {
      suggestions.add(project.title)
    }
    
    // Check tags
    if (project.tags) {
      project.tags.forEach(tag => {
        if (tag.toLowerCase().includes(lowerQuery)) {
          suggestions.add(tag)
        }
      })
    }
    
    // Check category
    if (project.category && project.category.toLowerCase().includes(lowerQuery)) {
      suggestions.add(project.category)
    }
  })
  
  return Array.from(suggestions).slice(0, limit)
}

export const buildSearchIndex = (projects) => {
  const index = {}
  
  projects.forEach(project => {
    const id = project._id || project.id
    const searchableText = [
      project.title,
      project.description,
      project.category,
      ...(project.tags || [])
    ].join(' ').toLowerCase()
    
    index[id] = {
      id,
      text: searchableText,
      project
    }
  })
  
  return index
}

export const fuzzySearch = (projects, query, threshold = 0.6) => {
  if (!query || query.length < 2) return []
  
  const lowerQuery = query.toLowerCase()
  
  const results = projects.map(project => {
    const searchText = [
      project.title,
      project.description,
      project.category,
      ...(project.tags || [])
    ].join(' ').toLowerCase()
    
    // Simple similarity score
    let score = 0
    const queryWords = lowerQuery.split(' ')
    
    queryWords.forEach(word => {
      if (searchText.includes(word)) {
        score += 1
      }
    })
    
    score = score / queryWords.length
    
    return { project, score }
  })
  
  return results
    .filter(r => r.score >= threshold)
    .sort((a, b) => b.score - a.score)
    .map(r => r.project)
}

// ===========================
// CALENDAR & SCHEDULING
// ===========================

export const getProjectCalendar = (projects, year, month) => {
  const calendar = {}
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  
  // Initialize calendar
  for (let day = 1; day <= daysInMonth; day++) {
    const dateKey = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
    calendar[dateKey] = {
      date: dateKey,
      milestones: [],
      deadlines: []
    }
  }
  
  // Fill calendar with milestones
  projects.forEach(project => {
    if (project.milestones) {
      project.milestones.forEach(milestone => {
        const dueDate = new Date(milestone.dueDate)
        if (dueDate.getFullYear() === year && dueDate.getMonth() === month) {
          const dateKey = dueDate.toISOString().split('T')[0]
          if (calendar[dateKey]) {
            calendar[dateKey].milestones.push({
              project: project.title,
              projectId: project._id || project.id,
              milestone: milestone.title,
              status: milestone.status
            })
          }
        }
      })
    }
    
    // Add project deadline
    if (project.endDate) {
      const endDate = new Date(project.endDate)
      if (endDate.getFullYear() === year && endDate.getMonth() === month) {
        const dateKey = endDate.toISOString().split('T')[0]
        if (calendar[dateKey]) {
          calendar[dateKey].deadlines.push({
            project: project.title,
            projectId: project._id || project.id,
            type: 'deadline'
          })
        }
      }
    }
  })
  
  return calendar
}

export const getUpcomingDeadlines = (projects, days = 7) => {
  const now = new Date()
  const futureDate = new Date(now.getTime() + days * 24 * 60 * 60 * 1000)
  const deadlines = []
  
  projects.forEach(project => {
    // Check project deadline
    if (project.endDate) {
      const endDate = new Date(project.endDate)
      if (endDate >= now && endDate <= futureDate) {
        deadlines.push({
          type: 'project',
          project: project.title,
          projectId: project._id || project.id,
          date: project.endDate,
          daysRemaining: Math.ceil((endDate - now) / (1000 * 60 * 60 * 24))
        })
      }
    }
    
    // Check milestone deadlines
    if (project.milestones) {
      project.milestones.forEach(milestone => {
        if (milestone.status !== 'completed' && milestone.status !== 'cancelled') {
          const dueDate = new Date(milestone.dueDate)
          if (dueDate >= now && dueDate <= futureDate) {
            deadlines.push({
              type: 'milestone',
              project: project.title,
              projectId: project._id || project.id,
              milestone: milestone.title,
              date: milestone.dueDate,
              daysRemaining: Math.ceil((dueDate - now) / (1000 * 60 * 60 * 24))
            })
          }
        }
      })
    }
  })
  
  return deadlines.sort((a, b) => a.daysRemaining - b.daysRemaining)
}

// ===========================
// NOTIFICATIONS & REMINDERS
// ===========================

export const getProjectNotifications = (project, userId) => {
  const notifications = []
  
  // Check if user is project owner or team member
  const isOwner = projectService.isProjectOwner(project, userId)
  const isMember = project.team?.some(m => 
    m.user._id === userId || m.user.id === userId
  )
  
  if (!isOwner && !isMember) {
    return notifications
  }
  
  // Overdue milestones
  const overdueMilestones = projectService.getOverdueMilestonesCount(project)
  if (overdueMilestones > 0) {
    notifications.push({
      type: 'warning',
      priority: 'high',
      message: `У проекта "${project.title}" ${overdueMilestones} просроченных milestone`
    })
  }
  
  // Project deadline approaching
  const remainingDays = projectService.getRemainingDays(project)
  if (remainingDays !== null && remainingDays <= 7 && remainingDays > 0) {
    notifications.push({
      type: 'info',
      priority: 'medium',
      message: `До завершения проекта "${project.title}" осталось ${remainingDays} дней`
    })
  }
  
  // Project overdue
  if (projectService.isProjectOverdue(project) && project.status === 'active') {
    notifications.push({
      type: 'error',
      priority: 'high',
      message: `Проект "${project.title}" просрочен!`
    })
  }
  
  // Upcoming milestones
  const upcomingMilestones = getUpcomingMilestones(project, 3)
  if (upcomingMilestones.length > 0) {
    notifications.push({
      type: 'info',
      priority: 'low',
      message: `В проекте "${project.title}" ${upcomingMilestones.length} milestone в ближайшие 3 дня`
    })
  }
  
  return notifications
}

// ===========================
// EXPORT UTILITIES
// ===========================

export const downloadProjectReport = (project, format = 'pdf') => {
  const report = generateProjectReport(project)
  const filename = `project-${project._id || project.id}-report.${format}`
  
  if (format === 'json') {
    const dataStr = JSON.stringify(report, null, 2)
    const dataBlob = new Blob([dataStr], { type: 'application/json' })
    const url = URL.createObjectURL(dataBlob)
    const link = document.createElement('a')
    link.href = url
    link.download = filename
    link.click()
    URL.revokeObjectURL(url)
  }
  
  // For PDF/other formats, you would need a PDF generation library
  console.log('Report generated:', report)
}

// ===========================
// ACCESSIBILITY HELPERS
// ===========================

export const getProjectAriaLabel = (project) => {
  const progress = projectService.calculateProgress(project)
  const status = projectService.getProjectStatusLabel(project.status)
  return `${project.title}, ${status}, прогресс ${progress}%`
}

export const getProjectKeyboardShortcuts = () => {
  return {
    'Ctrl+N': 'Создать новый проект',
    'Ctrl+S': 'Сохранить проект',
    'Ctrl+E': 'Редактировать проект',
    'Ctrl+D': 'Удалить проект',
    'Ctrl+F': 'Поиск проектов',
    'Ctrl+L': 'Добавить в избранное',
    'Ctrl+K': 'Открыть команды',
    'Escape': 'Закрыть модальное окно'
  }
}

// ===========================
// LOCALIZATION
// ===========================

export const localizeProjectStatus = (status, locale = 'ru') => {
  const translations = {
    ru: {
      draft: 'Черновик',
      active: 'Активный',
      completed: 'Завершен',
      archived: 'Архивирован',
      cancelled: 'Отменен'
    },
    en: {
      draft: 'Draft',
      active: 'Active',
      completed: 'Completed',
      archived: 'Archived',
      cancelled: 'Cancelled'
    }
  }
  
  return translations[locale]?.[status] || status
}

export const localizeProjectCategory = (category, locale = 'ru') => {
  const translations = {
    ru: {
      'Web Development': 'Веб-разработка',
      'Mobile Development': 'Мобильная разработка',
      'Design': 'Дизайн',
      'Marketing': 'Маркетинг',
      'Research': 'Исследования',
      'AI/ML': 'ИИ/МО',
      'Blockchain': 'Блокчейн',
      'IoT': 'Интернет вещей',
      'Gaming': 'Игры',
      'Education': 'Образование'
    },
    en: {
      'Web Development': 'Web Development',
      'Mobile Development': 'Mobile Development',
      'Design': 'Design',
      'Marketing': 'Marketing',
      'Research': 'Research',
      'AI/ML': 'AI/ML',
      'Blockchain': 'Blockchain',
      'IoT': 'IoT',
      'Gaming': 'Gaming',
      'Education': 'Education'
    }
  }
  
  return translations[locale]?.[category] || category
}

// ===========================
// ACTIVITY TRACKING
// ===========================

export const trackProjectActivity = (project, action, userId) => {
  const activity = {
    projectId: project._id || project.id,
    userId,
    action,
    timestamp: new Date().toISOString(),
    metadata: {
      projectTitle: project.title,
      projectStatus: project.status
    }
  }
  
  // Store in localStorage for tracking
  const activities = JSON.parse(localStorage.getItem('projectActivities') || '[]')
  activities.push(activity)
  
  // Keep only last 100 activities
  if (activities.length > 100) {
    activities.shift()
  }
  
  localStorage.setItem('projectActivities', JSON.stringify(activities))
  
  return activity
}

export const getRecentActivities = (limit = 10) => {
  const activities = JSON.parse(localStorage.getItem('projectActivities') || '[]')
  return activities.slice(-limit).reverse()
}

// ===========================
// COLLABORATION TOOLS
// ===========================

export const generateInviteLink = (project, role = 'member') => {
  const baseUrl = window.location.origin
  const token = btoa(JSON.stringify({
    projectId: project._id || project.id,
    role,
    timestamp: Date.now()
  }))
  return `${baseUrl}/invite/${token}`
}

export const parseInviteLink = (token) => {
  try {
    return JSON.parse(atob(token))
  } catch (error) {
    console.error('Invalid invite link:', error)
    return null
  }
}

export const generateCollaborationCode = (project) => {
  const code = Math.random().toString(36).substring(2, 8).toUpperCase()
  return `${code}-${(project._id || project.id).substring(0, 4).toUpperCase()}`
}

// ===========================
// PERFORMANCE METRICS
// ===========================

export const calculateVelocity = (project) => {
  if (!project.milestones || project.milestones.length === 0) {
    return 0
  }
  
  const completedMilestones = project.milestones.filter(
    m => m.status === 'completed'
  )
  
  if (completedMilestones.length === 0) {
    return 0
  }
  
  const projectAge = (Date.now() - new Date(project.createdAt)) / (1000 * 60 * 60 * 24)
  return completedMilestones.length / projectAge
}

export const calculateBurndown = (project) => {
  if (!project.milestones || project.milestones.length === 0) {
    return []
  }
  
  const totalMilestones = project.milestones.length
  const data = []
  
  // Group milestones by completion date
  const completed = project.milestones
    .filter(m => m.status === 'completed' && m.completedAt)
    .sort((a, b) => new Date(a.completedAt) - new Date(b.completedAt))
  
  let remaining = totalMilestones
  
  completed.forEach(milestone => {
    remaining--
    data.push({
      date: milestone.completedAt,
      remaining,
      percentage: (remaining / totalMilestones) * 100
    })
  })
  
  return data
}

export const calculateCycleTime = (project) => {
  if (!project.milestones || project.milestones.length === 0) {
    return null
  }
  
  const completed = project.milestones.filter(
    m => m.status === 'completed' && m.startedAt && m.completedAt
  )
  
  if (completed.length === 0) {
    return null
  }
  
  const totalTime = completed.reduce((sum, m) => {
    const start = new Date(m.startedAt)
    const end = new Date(m.completedAt)
    return sum + (end - start)
  }, 0)
  
  const averageMs = totalTime / completed.length
  const averageDays = averageMs / (1000 * 60 * 60 * 24)
  
  return Math.round(averageDays * 10) / 10
}

export const calculateLeadTime = (project) => {
  if (!project.milestones || project.milestones.length === 0) {
    return null
  }
  
  const completed = project.milestones.filter(
    m => m.status === 'completed' && m.createdAt && m.completedAt
  )
  
  if (completed.length === 0) {
    return null
  }
  
  const totalTime = completed.reduce((sum, m) => {
    const created = new Date(m.createdAt)
    const completed = new Date(m.completedAt)
    return sum + (completed - created)
  }, 0)
  
  const averageMs = totalTime / completed.length
  const averageDays = averageMs / (1000 * 60 * 60 * 24)
  
  return Math.round(averageDays * 10) / 10
}

// ===========================
// RISK ASSESSMENT
// ===========================

export const assessProjectRisk = (project) => {
  const risks = []
  let riskScore = 0
  
  // Time-based risks
  const remainingDays = projectService.getRemainingDays(project)
  if (remainingDays !== null) {
    if (remainingDays < 0) {
      risks.push({
        level: 'critical',
        type: 'time',
        message: 'Проект просрочен'
      })
      riskScore += 30
    } else if (remainingDays <= 7) {
      risks.push({
        level: 'high',
        type: 'time',
        message: 'Скоро дедлайн'
      })
      riskScore += 20
    }
  }
  
  // Progress-based risks
  const progress = projectService.calculateProgress(project)
  const expectedProgress = remainingDays !== null ? 
    ((1 - (remainingDays / projectService.getProjectDuration(project))) * 100) : 50
  
  if (progress < expectedProgress - 20) {
    risks.push({
      level: 'high',
      type: 'progress',
      message: 'Проект отстает от графика'
    })
    riskScore += 25
  }
  
  // Team-based risks
  const teamSize = project.team?.length || 0
  if (teamSize === 0) {
    risks.push({
      level: 'medium',
      type: 'team',
      message: 'Нет команды'
    })
    riskScore += 15
  }
  
  // Milestone-based risks
  const overdueMilestones = projectService.getOverdueMilestonesCount(project)
  if (overdueMilestones > 0) {
    risks.push({
      level: 'high',
      type: 'milestones',
      message: `${overdueMilestones} просроченных milestone`
    })
    riskScore += overdueMilestones * 10
  }
  
  // Activity-based risks
  if (project.lastActivity) {
    const daysSinceActivity = (Date.now() - new Date(project.lastActivity)) / (1000 * 60 * 60 * 24)
    if (daysSinceActivity > 14) {
      risks.push({
        level: 'medium',
        type: 'activity',
        message: 'Долго не было активности'
      })
      riskScore += 15
    }
  }
  
  // Determine overall risk level
  let riskLevel = 'low'
  if (riskScore >= 50) riskLevel = 'critical'
  else if (riskScore >= 30) riskLevel = 'high'
  else if (riskScore >= 15) riskLevel = 'medium'
  
  return {
    level: riskLevel,
    score: Math.min(riskScore, 100),
    risks
  }
}

// ===========================
// RESOURCE PLANNING
// ===========================

export const calculateResourceUtilization = (projects, userId) => {
  const userProjects = projects.filter(p => 
    projectService.isProjectOwner(p, userId) ||
    p.team?.some(m => m.user._id === userId || m.user.id === userId)
  )
  
  const activeProjects = userProjects.filter(p => p.status === 'active')
  const totalHours = activeProjects.reduce((sum, p) => {
    return sum + (p.estimatedHours || 40) // Default 40 hours per project
  }, 0)
  
  const availableHours = 40 // Hours per week
  const utilization = (totalHours / availableHours) * 100
  
  return {
    activeProjects: activeProjects.length,
    totalHours,
    availableHours,
    utilization: Math.round(utilization),
    overloaded: utilization > 100
  }
}

export const suggestResourceAllocation = (project) => {
  const suggestions = []
  
  const teamSize = project.team?.length || 0
  const milestonesCount = project.milestones?.length || 0
  const progress = projectService.calculateProgress(project)
  
  // Suggest adding team members
  if (milestonesCount > 5 && teamSize < 3) {
    suggestions.push({
      type: 'team',
      priority: 'high',
      message: 'Рекомендуется увеличить команду для эффективной работы'
    })
  }
  
  // Suggest breaking down milestones
  if (milestonesCount < 3 && project.status === 'active') {
    suggestions.push({
      type: 'planning',
      priority: 'medium',
      message: 'Добавьте больше milestone для лучшего контроля'
    })
  }
  
  // Suggest prioritization
  if (progress < 25 && projectService.getRemainingDays(project) < 30) {
    suggestions.push({
      type: 'priority',
      priority: 'high',
      message: 'Требуется приоритизация задач'
    })
  }
  
  return suggestions
}

// ===========================
// AUTOMATION HELPERS
// ===========================

export const autoUpdateProjectStatus = (project) => {
  const progress = projectService.calculateProgress(project)
  const isOverdue = projectService.isProjectOverdue(project)
  
  let newStatus = project.status
  
  if (progress === 100 && project.status === 'active') {
    newStatus = 'completed'
  } else if (isOverdue && project.status === 'active') {
    newStatus = 'delayed'
  } else if (progress > 0 && project.status === 'draft') {
    newStatus = 'active'
  }
  
  return newStatus
}

export const autoAssignPriority = (project) => {
  const risk = assessProjectRisk(project)
  const remainingDays = projectService.getRemainingDays(project)
  
  if (risk.level === 'critical') return 'critical'
  if (risk.level === 'high' || (remainingDays !== null && remainingDays <= 7)) return 'high'
  if (risk.level === 'medium' || (remainingDays !== null && remainingDays <= 30)) return 'medium'
  
  return 'low'
}

export const generateSmartRecommendations = (project) => {
  const recommendations = []
  const progress = projectService.calculateProgress(project)
  const health = projectService.calculateProjectHealth(project)
  const risk = assessProjectRisk(project)
  
  // Progress recommendations
  if (progress === 0 && project.status === 'active') {
    recommendations.push({
      category: 'progress',
      priority: 'high',
      title: 'Начните работу над проектом',
      description: 'Проект активен, но работа еще не началась',
      action: 'createFirstMilestone'
    })
  }
  
  // Health recommendations
  if (health.health === 'poor' || health.health === 'critical') {
    recommendations.push({
      category: 'health',
      priority: 'high',
      title: 'Улучшите состояние проекта',
      description: health.issues.join(', '),
      action: 'reviewProject'
    })
  }
  
  // Risk recommendations
  if (risk.level === 'high' || risk.level === 'critical') {
    recommendations.push({
      category: 'risk',
      priority: 'critical',
      title: 'Снизьте риски проекта',
      description: risk.risks.map(r => r.message).join(', '),
      action: 'mitigateRisks'
    })
  }
  
  // Team recommendations
  if (!project.team || project.team.length === 0) {
    recommendations.push({
      category: 'team',
      priority: 'medium',
      title: 'Пригласите команду',
      description: 'Работа в команде повышает эффективность',
      action: 'inviteTeam'
    })
  }
  
  // Documentation recommendations
  if (!project.description || project.description.length < 100) {
    recommendations.push({
      category: 'documentation',
      priority: 'low',
      title: 'Улучшите описание',
      description: 'Подробное описание помогает привлечь участников',
      action: 'improveDescription'
    })
  }
  
  return recommendations.sort((a, b) => {
    const priorityOrder = { critical: 0, high: 1, medium: 2, low: 3 }
    return priorityOrder[a.priority] - priorityOrder[b.priority]
  })
}

// ===========================
// INTEGRATIONS
// ===========================

export const exportToGitHub = (project) => {
  const markdown = `# ${project.title}

## Description
${project.description}

## Status
- **Status**: ${projectService.getProjectStatusLabel(project.status)}
- **Progress**: ${projectService.calculateProgress(project)}%
- **Category**: ${project.category}

## Team
${project.team?.map(m => `- ${m.user.firstName} ${m.user.lastName} (${formatTeamMemberRole(m.role)})`).join('\n') || 'No team members'}

## Milestones
${project.milestones?.map(m => `- [${m.status === 'completed' ? 'x' : ' '}] ${m.title} - ${m.description || ''}`).join('\n') || 'No milestones'}

## Tags
${project.tags?.map(t => `\`${t}\``).join(', ') || 'No tags'}

---
Generated on ${new Date().toLocaleDateString()}
`
  
  return markdown
}

export const exportToTrello = (project) => {
  return {
    name: project.title,
    desc: project.description,
    lists: [
      { name: 'To Do', cards: [] },
      { name: 'In Progress', cards: [] },
      { name: 'Done', cards: [] }
    ],
    milestones: project.milestones?.map(m => ({
      name: m.title,
      desc: m.description,
      due: m.dueDate,
      list: m.status === 'completed' ? 'Done' : 
            m.status === 'active' ? 'In Progress' : 'To Do'
    })) || []
  }
}

export const exportToNotion = (project) => {
  return {
    properties: {
      Name: { title: [{ text: { content: project.title } }] },
      Status: { select: { name: project.status } },
      Category: { select: { name: project.category } },
      Progress: { number: projectService.calculateProgress(project) },
      Tags: { multi_select: project.tags?.map(t => ({ name: t })) || [] },
      'Start Date': { date: { start: project.startDate } },
      'End Date': { date: { start: project.endDate } },
      'Team Size': { number: project.team?.length || 0 }
    },
    children: [
      {
        object: 'block',
        type: 'paragraph',
        paragraph: {
          rich_text: [{ text: { content: project.description } }]
        }
      }
    ]
  }
}

// ===========================
// WEBHOOKS & EVENTS
// ===========================

export const triggerProjectWebhook = async (project, event, data = {}) => {
  if (!project.webhookUrl) return
  
  const payload = {
    event,
    project: {
      id: project._id || project.id,
      title: project.title,
      status: project.status
    },
    data,
    timestamp: new Date().toISOString()
  }
  
  try {
    await fetch(project.webhookUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify(payload)
    })
  } catch (error) {
    console.error('Webhook error:', error)
  }
}

// ===========================
// DEBUGGING & LOGGING
// ===========================

export const debugProject = (project) => {
  console.group(`🔍 Project Debug: ${project.title}`)
  console.log('ID:', project._id || project.id)
  console.log('Status:', project.status)
  console.log('Progress:', projectService.calculateProgress(project) + '%')
  console.log('Health:', projectService.calculateProjectHealth(project))
  console.log('Risk:', assessProjectRisk(project))
  console.log('Stats:', projectService.getProjectStats(project))
  console.log('Team:', project.team)
  console.log('Milestones:', project.milestones)
  console.groupEnd()
}

export const validateProjectIntegrity = (project) => {
  const issues = []
  
  if (!project.title) issues.push('Missing title')
  if (!project.description) issues.push('Missing description')
  if (!project.category) issues.push('Missing category')
  if (!project.status) issues.push('Missing status')
  if (!project.owner) issues.push('Missing owner')
  
  if (project.startDate && project.endDate) {
    if (new Date(project.endDate) < new Date(project.startDate)) {
      issues.push('Invalid date range')
    }
  }
  
  if (project.milestones) {
    project.milestones.forEach((m, i) => {
      if (!m.title) issues.push(`Milestone ${i + 1}: Missing title`)
      if (!m.dueDate) issues.push(`Milestone ${i + 1}: Missing due date`)
    })
  }
  
  return {
    isValid: issues.length === 0,
    issues
  }
}

// ===========================
// TESTING UTILITIES
// ===========================

export const createMockProject = (overrides = {}) => {
  return {
    _id: 'mock-' + Math.random().toString(36).substr(2, 9),
    title: 'Mock Project',
    description: 'This is a mock project for testing',
    category: 'Web Development',
    status: 'active',
    tags: ['test', 'mock'],
    owner: {
      _id: 'user-1',
      firstName: 'John',
      lastName: 'Doe'
    },
    team: [],
    milestones: [],
    likes: 0,
    views: 0,
    commentsCount: 0,
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
    ...overrides
  }
}

export const generateTestData = (count = 10) => {
  const projects = []
  const categories = ['Web Development', 'Mobile Development', 'Design', 'Marketing']
  const statuses = ['draft', 'active', 'completed', 'archived']
  
  for (let i = 0; i < count; i++) {
    projects.push(createMockProject({
      title: `Test Project ${i + 1}`,
      category: categories[Math.floor(Math.random() * categories.length)],
      status: statuses[Math.floor(Math.random() * statuses.length)],
      likes: Math.floor(Math.random() * 100),
      views: Math.floor(Math.random() * 1000),
      commentsCount: Math.floor(Math.random() * 50),
      team: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, j) => ({
        user: {
          _id: `user-${j}`,
          firstName: `User${j}`,
          lastName: `Test${j}`
        },
        role: ['owner', 'admin', 'member'][Math.floor(Math.random() * 3)]
      })),
      milestones: Array.from({ length: Math.floor(Math.random() * 5) + 1 }, (_, k) => ({
        _id: `milestone-${k}`,
        title: `Milestone ${k + 1}`,
        description: `Description for milestone ${k + 1}`,
        dueDate: new Date(Date.now() + (k + 1) * 7 * 24 * 60 * 60 * 1000).toISOString(),
        status: ['pending', 'active', 'completed'][Math.floor(Math.random() * 3)]
      }))
    }))
  }
  
  return projects
}

// ===========================
// OFFLINE SUPPORT
// ===========================

export const cacheProjectForOffline = (project) => {
  try {
    const cached = JSON.parse(localStorage.getItem('offlineProjects') || '{}')
    cached[project._id || project.id] = {
      project,
      cachedAt: Date.now()
    }
    localStorage.setItem('offlineProjects', JSON.stringify(cached))
    return true
  } catch (error) {
    console.error('Error caching project:', error)
    return false
  }
}

export const getOfflineProject = (projectId) => {
  try {
    const cached = JSON.parse(localStorage.getItem('offlineProjects') || '{}')
    const item = cached[projectId]
    
    if (!item) return null
    
    // Check if cache is still valid (24 hours)
    const maxAge = 24 * 60 * 60 * 1000
    if (Date.now() - item.cachedAt > maxAge) {
      return null
    }
    
    return item.project
  } catch (error) {
    console.error('Error getting offline project:', error)
    return null
  }
}

export const clearOfflineCache = () => {
  try {
    localStorage.removeItem('offlineProjects')
    return true
  } catch (error) {
    console.error('Error clearing offline cache:', error)
    return false
  }
}

export const syncOfflineChanges = async () => {
  try {
    const pendingChanges = JSON.parse(localStorage.getItem('pendingProjectChanges') || '[]')
    
    if (pendingChanges.length === 0) {
      return { success: true, synced: 0 }
    }
    
    const results = []
    
    for (const change of pendingChanges) {
      try {
        let result
        switch (change.type) {
          case 'create':
            result = await projectService.createProject(change.data)
            break
          case 'update':
            result = await projectService.updateProject(change.projectId, change.data)
            break
          case 'delete':
            result = await projectService.deleteProject(change.projectId)
            break
          default:
            result = { success: false, error: 'Unknown change type' }
        }
        results.push({ change, result })
      } catch (error) {
        results.push({ change, result: { success: false, error: error.message } })
      }
    }
    
    // Clear synced changes
    const failedChanges = results
      .filter(r => !r.result.success)
      .map(r => r.change)
    
    localStorage.setItem('pendingProjectChanges', JSON.stringify(failedChanges))
    
    return {
      success: true,
      synced: results.filter(r => r.result.success).length,
      failed: failedChanges.length,
      results
    }
  } catch (error) {
    return {
      success: false,
      error: error.message
    }
  }
}

export const queueOfflineChange = (type, projectId, data) => {
  try {
    const pending = JSON.parse(localStorage.getItem('pendingProjectChanges') || '[]')
    pending.push({
      type,
      projectId,
      data,
      timestamp: Date.now()
    })
    localStorage.setItem('pendingProjectChanges', JSON.stringify(pending))
    return true
  } catch (error) {
    console.error('Error queuing offline change:', error)
    return false
  }
}

// ===========================
// REAL-TIME UPDATES
// ===========================

class ProjectRealtimeManager {
  constructor() {
    this.subscribers = new Map()
    this.socket = null
  }

  connect(url) {
    if (this.socket) return
    
    try {
      this.socket = new WebSocket(url)
      
      this.socket.onopen = () => {
        console.log('✅ Project realtime connection established')
      }
      
      this.socket.onmessage = (event) => {
        try {
          const message = JSON.parse(event.data)
          this.handleMessage(message)
        } catch (error) {
          console.error('Error parsing realtime message:', error)
        }
      }
      
      this.socket.onerror = (error) => {
        console.error('❌ Realtime connection error:', error)
      }
      
      this.socket.onclose = () => {
        console.log('🔌 Realtime connection closed')
        this.socket = null
        // Attempt reconnection after 5 seconds
        setTimeout(() => this.connect(url), 5000)
      }
    } catch (error) {
      console.error('Error connecting to realtime service:', error)
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close()
      this.socket = null
    }
  }

  subscribe(projectId, callback) {
    if (!this.subscribers.has(projectId)) {
      this.subscribers.set(projectId, new Set())
    }
    this.subscribers.get(projectId).add(callback)
    
    // Send subscription message to server
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: 'subscribe',
        projectId
      }))
    }
    
    // Return unsubscribe function
    return () => this.unsubscribe(projectId, callback)
  }

  unsubscribe(projectId, callback) {
    const callbacks = this.subscribers.get(projectId)
    if (callbacks) {
      callbacks.delete(callback)
      if (callbacks.size === 0) {
        this.subscribers.delete(projectId)
        
        // Send unsubscribe message to server
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
          this.socket.send(JSON.stringify({
            type: 'unsubscribe',
            projectId
          }))
        }
      }
    }
  }

  handleMessage(message) {
    const { type, projectId, data } = message
    
    const callbacks = this.subscribers.get(projectId)
    if (!callbacks) return
    
    callbacks.forEach(callback => {
      try {
        callback({ type, data })
      } catch (error) {
        console.error('Error in realtime callback:', error)
      }
    })
  }

  emit(projectId, type, data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: 'emit',
        projectId,
        eventType: type,
        data
      }))
    }
  }
}

export const realtimeManager = new ProjectRealtimeManager()

// ===========================
// UNDO/REDO FUNCTIONALITY
// ===========================

class ProjectHistoryManager {
  constructor() {
    this.history = []
    this.currentIndex = -1
    this.maxHistorySize = 50
  }

  push(action, data) {
    // Remove any future history if we're not at the end
    if (this.currentIndex < this.history.length - 1) {
      this.history = this.history.slice(0, this.currentIndex + 1)
    }
    
    this.history.push({
      action,
      data,
      timestamp: Date.now()
    })
    
    // Limit history size
    if (this.history.length > this.maxHistorySize) {
      this.history.shift()
    } else {
      this.currentIndex++
    }
  }

  canUndo() {
    return this.currentIndex >= 0
  }

  canRedo() {
    return this.currentIndex < this.history.length - 1
  }

  undo() {
    if (!this.canUndo()) return null
    
    const action = this.history[this.currentIndex]
    this.currentIndex--
    return action
  }

  redo() {
    if (!this.canRedo()) return null
    
    this.currentIndex++
    return this.history[this.currentIndex]
  }

  clear() {
    this.history = []
    this.currentIndex = -1
  }

  getHistory() {
    return this.history
  }
}

export const projectHistory = new ProjectHistoryManager()

// ===========================
// KEYBOARD SHORTCUTS
// ===========================

export const registerProjectKeyboardShortcuts = (callbacks = {}) => {
  const handleKeyDown = (event) => {
    const { ctrlKey, metaKey, shiftKey, key } = event
    const isMod = ctrlKey || metaKey
    
    // Ctrl/Cmd + N - New Project
    if (isMod && key === 'n' && callbacks.onNew) {
      event.preventDefault()
      callbacks.onNew()
    }
    
    // Ctrl/Cmd + S - Save Project
    if (isMod && key === 's' && callbacks.onSave) {
      event.preventDefault()
      callbacks.onSave()
    }
    
    // Ctrl/Cmd + E - Edit Project
    if (isMod && key === 'e' && callbacks.onEdit) {
      event.preventDefault()
      callbacks.onEdit()
    }
    
    // Ctrl/Cmd + D - Delete Project
    if (isMod && key === 'd' && callbacks.onDelete) {
      event.preventDefault()
      callbacks.onDelete()
    }
    
    // Ctrl/Cmd + F - Search
    if (isMod && key === 'f' && callbacks.onSearch) {
      event.preventDefault()
      callbacks.onSearch()
    }
    
    // Ctrl/Cmd + L - Like/Unlike
    if (isMod && key === 'l' && callbacks.onLike) {
      event.preventDefault()
      callbacks.onLike()
    }
    
    // Ctrl/Cmd + K - Command Palette
    if (isMod && key === 'k' && callbacks.onCommand) {
      event.preventDefault()
      callbacks.onCommand()
    }
    
    // Ctrl/Cmd + Z - Undo
    if (isMod && !shiftKey && key === 'z' && callbacks.onUndo) {
      event.preventDefault()
      callbacks.onUndo()
    }
    
    // Ctrl/Cmd + Shift + Z - Redo
    if (isMod && shiftKey && key === 'z' && callbacks.onRedo) {
      event.preventDefault()
      callbacks.onRedo()
    }
    
    // Escape - Close/Cancel
    if (key === 'Escape' && callbacks.onClose) {
      event.preventDefault()
      callbacks.onClose()
    }
  }
  
  document.addEventListener('keydown', handleKeyDown)
  
  // Return cleanup function
  return () => {
    document.removeEventListener('keydown', handleKeyDown)
  }
}

// ===========================
// DRAG AND DROP
// ===========================

export const handleProjectDragStart = (event, project) => {
  event.dataTransfer.effectAllowed = 'move'
  event.dataTransfer.setData('application/json', JSON.stringify({
    type: 'project',
    id: project._id || project.id,
    project
  }))
}

export const handleProjectDragOver = (event) => {
  event.preventDefault()
  event.dataTransfer.dropEffect = 'move'
}

export const handleProjectDrop = (event, targetStatus) => {
  event.preventDefault()
  
  try {
    const data = JSON.parse(event.dataTransfer.getData('application/json'))
    
    if (data.type === 'project') {
      return {
        projectId: data.id,
        project: data.project,
        targetStatus
      }
    }
  } catch (error) {
    console.error('Error handling drop:', error)
  }
  
  return null
}

// ===========================
// CLIPBOARD OPERATIONS
// ===========================

export const copyProjectToClipboard = async (project) => {
  try {
    const projectData = {
      title: project.title,
      description: project.description,
      category: project.category,
      tags: project.tags,
      milestones: project.milestones
    }
    
    await navigator.clipboard.writeText(JSON.stringify(projectData, null, 2))
    
    return {
      success: true,
      message: 'Данные проекта скопированы в буфер обмена'
    }
  } catch (error) {
    return {
      success: false,
      error: 'Не удалось скопировать данные'
    }
  }
}

export const pasteProjectFromClipboard = async () => {
  try {
    const text = await navigator.clipboard.readText()
    const projectData = JSON.parse(text)
    
    // Validate basic structure
    if (!projectData.title || !projectData.description) {
      throw new Error('Invalid project data')
    }
    
    return {
      success: true,
      data: projectData
    }
  } catch (error) {
    return {
      success: false,
      error: 'Не удалось вставить данные проекта'
    }
  }
}

// ===========================
// URL UTILITIES
// ===========================

export const generateProjectUrl = (project, absolute = false) => {
  const slug = projectService.generateProjectSlug(project.title)
  const path = `/projects/${project._id || project.id}/${slug}`
  
  if (absolute) {
    return `${window.location.origin}${path}`
  }
  
  return path
}

export const parseProjectUrl = (url) => {
  const match = url.match(/\/projects\/([^\/]+)(?:\/([^\/]+))?/)
  
  if (!match) return null
  
  return {
    projectId: match[1],
    slug: match[2] || null
  }
}

// ===========================
// RESPONSIVE UTILITIES
// ===========================

export const getProjectGridColumns = (windowWidth) => {
  if (windowWidth < 640) return 1  // mobile
  if (windowWidth < 768) return 2  // tablet
  if (windowWidth < 1024) return 3 // small desktop
  if (windowWidth < 1280) return 4 // desktop
  return 5 // large desktop
}

export const getProjectCardSize = (windowWidth) => {
  if (windowWidth < 640) return 'small'
  if (windowWidth < 1024) return 'medium'
  return 'large'
}

// ===========================
// IMAGE UTILITIES
// ===========================

export const getProjectImageUrl = (project, size = 'medium') => {
  if (!project.image) return null
  
  const sizes = {
    thumbnail: 150,
    small: 300,
    medium: 600,
    large: 1200
  }
  
  const width = sizes[size] || sizes.medium
  
  // If using image CDN service
  if (project.image.includes('cloudinary') || project.image.includes('imgix')) {
    return `${project.image}?w=${width}&q=80&auto=format`
  }
  
  return project.image
}

export const generateProjectThumbnail = async (imageFile) => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    
    reader.onload = (e) => {
      const img = new Image()
      
      img.onload = () => {
        const canvas = document.createElement('canvas')
        const ctx = canvas.getContext('2d')
        
        const maxSize = 300
        let width = img.width
        let height = img.height
        
        if (width > height) {
          if (width > maxSize) {
            height = (height * maxSize) / width
            width = maxSize
          }
        } else {
          if (height > maxSize) {
            width = (width * maxSize) / height
            height = maxSize
          }
        }
        
        canvas.width = width
        canvas.height = height
        
        ctx.drawImage(img, 0, 0, width, height)
        
        canvas.toBlob((blob) => {
          resolve(blob)
        }, 'image/jpeg', 0.8)
      }
      
      img.onerror = reject
      img.src = e.target.result
    }
    
    reader.onerror = reject
    reader.readAsDataURL(imageFile)
  })
}

// ===========================
// PRINT UTILITIES
// ===========================

export const printProjectReport = (project) => {
  const report = generateProjectReport(project)
  
  const printWindow = window.open('', '_blank')
  printWindow.document.write(`
    <!DOCTYPE html>
    <html>
    <head>
      <title>${project.title} - Отчет</title>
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
        .milestone {
          padding: 10px;
          margin: 10px 0;
          border-left: 3px solid #4CAF50;
          background: #f5f5f5;
        }
        @media print {
          button { display: none; }
        }
      </style>
    </head>
    <body>
      <button onclick="window.print()">Печать</button>
      <h1>${project.title}</h1>
      <p>${project.description}</p>
      
      <h2>Статистика</h2>
      <div class="stat">
        <span>Прогресс:</span>
        <strong>${report.stats.progress}%</strong>
      </div>
      <div class="stat">
        <span>Статус:</span>
        <strong>${projectService.getProjectStatusLabel(project.status)}</strong>
      </div>
      <div class="stat">
        <span>Категория:</span>
        <strong>${project.category}</strong>
      </div>
      <div class="stat">
        <span>Размер команды:</span>
        <strong>${report.stats.teamSize}</strong>
      </div>
      
      <h2>Milestones</h2>
      ${project.milestones?.map(m => `
        <div class="milestone">
          <strong>${m.title}</strong>
          <p>${m.description || ''}</p>
          <small>Срок: ${formatMilestoneDeadline(m)}</small>
        </div>
      `).join('') || '<p>Нет milestones</p>'}
      
      <p style="margin-top: 40px; color: #999; font-size: 12px;">
        Сгенерировано: ${new Date().toLocaleString('ru-RU')}
      </p>
    </body>
    </html>
  `)
  
  printWindow.document.close()
}

// ===========================
// ERROR HANDLING
// ===========================

export const handleProjectError = (error, context = '') => {
  const errorInfo = {
    message: error.message || 'Unknown error',
    code: error.code || 'UNKNOWN_ERROR',
    context,
    timestamp: new Date().toISOString(),
    stack: error.stack
  }
  
  // Log to console in development
  if (import.meta.env.DEV) {
    console.error('❌ Project Error:', errorInfo)
  }
  
  // Send to error tracking service
  if (window.errorTracker) {
    window.errorTracker.captureException(error, { context })
  }
  
  // Store in localStorage for debugging
  try {
    const errors = JSON.parse(localStorage.getItem('projectErrors') || '[]')
    errors.push(errorInfo)
    if (errors.length > 50) errors.shift() // Keep only last 50 errors
    localStorage.setItem('projectErrors', JSON.stringify(errors))
  } catch (e) {
    console.error('Failed to store error:', e)
  }
  
  return errorInfo
}

export const getProjectErrors = () => {
  try {
    return JSON.parse(localStorage.getItem('projectErrors') || '[]')
  } catch (error) {
    return []
  }
}

export const clearProjectErrors = () => {
  localStorage.removeItem('projectErrors')
}

// ===========================
// FINAL EXPORTS
// ===========================

export default projectService

// Export all utility functions
export {
  projectService as default,
  ProjectService,
  realtimeManager,
  projectHistory,
  ProjectRealtimeManager,
  ProjectHistoryManager
}