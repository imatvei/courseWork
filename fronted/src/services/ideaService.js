import api, { handleAPIError } from './api'
import { ideasAPI } from './api'

// ===========================
// IDEA SERVICE CLASS
// ===========================

class IdeaService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5 minutes
  }

  // ===========================
  // GET IDEAS
  // ===========================

  async getAllIdeas(params = {}) {
    try {
      const cacheKey = `ideas_${JSON.stringify(params)}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          ideas: cached.data,
          total: cached.total,
          cached: true
        }
      }

      const response = await ideasAPI.getAll(params)

      this.setCache(cacheKey, {
        data: response.ideas,
        total: response.total
      })

      return {
        success: true,
        ideas: response.ideas,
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

  async getIdeaById(id) {
    try {
      const cacheKey = `idea_${id}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          idea: cached,
          cached: true
        }
      }

      const response = await ideasAPI.getById(id)
      const idea = response.idea

      this.setCache(cacheKey, idea)

      return {
        success: true,
        idea
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getMyIdeas(params = {}) {
    try {
      const response = await ideasAPI.getMy(params)

      return {
        success: true,
        ideas: response.ideas,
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

  async getTrendingIdeas(limit = 10) {
    try {
      const cacheKey = `trending_ideas_${limit}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          ideas: cached,
          cached: true
        }
      }

      const response = await ideasAPI.getTrending(limit)

      this.setCache(cacheKey, response.ideas)

      return {
        success: true,
        ideas: response.ideas
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getFeaturedIdeas() {
    try {
      const cacheKey = 'featured_ideas'
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          ideas: cached,
          cached: true
        }
      }

      const response = await ideasAPI.getFeatured()

      this.setCache(cacheKey, response.ideas)

      return {
        success: true,
        ideas: response.ideas
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getRecentIdeas(limit = 20) {
    try {
      const response = await ideasAPI.getAll({
        sort: 'createdAt',
        order: 'desc',
        limit
      })

      return {
        success: true,
        ideas: response.ideas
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

  async createIdea(ideaData) {
    try {
      // Validate idea data
      const validation = this.validateIdeaData(ideaData)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await ideasAPI.create(ideaData)

      // Clear cache
      this.clearCache()

      return {
        success: true,
        idea: response.idea,
        message: 'Идея успешно создана!'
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

  async updateIdea(id, ideaData) {
    try {
      // Validate idea data
      const validation = this.validateIdeaData(ideaData, true)
      if (!validation.isValid) {
        return {
          success: false,
          error: 'Ошибка валидации',
          errors: validation.errors
        }
      }

      const response = await ideasAPI.update(id, ideaData)

      // Clear cache for this idea
      this.removeFromCache(`idea_${id}`)
      this.clearCache()

      return {
        success: true,
        idea: response.idea,
        message: 'Идея успешно обновлена!'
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

  async deleteIdea(id) {
    try {
      await ideasAPI.delete(id)

      // Clear cache
      this.removeFromCache(`idea_${id}`)
      this.clearCache()

      return {
        success: true,
        message: 'Идея успешно удалена'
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

  async searchIdeas(query, filters = {}) {
    try {
      if (!query || query.trim().length < 2) {
        return {
          success: false,
          error: 'Запрос должен содержать минимум 2 символа'
        }
      }

      const response = await ideasAPI.search(query, filters)

      return {
        success: true,
        ideas: response.ideas,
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
  // VOTES
  // ===========================

  async upvoteIdea(id) {
    try {
      const response = await ideasAPI.upvote(id)

      // Update cache
      const cacheKey = `idea_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.upvotes = response.upvotes
        cached.downvotes = response.downvotes
        cached.userVote = 'upvote'
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        upvotes: response.upvotes,
        downvotes: response.downvotes,
        message: 'Голос учтен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async downvoteIdea(id) {
    try {
      const response = await ideasAPI.downvote(id)

      // Update cache
      const cacheKey = `idea_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.upvotes = response.upvotes
        cached.downvotes = response.downvotes
        cached.userVote = 'downvote'
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        upvotes: response.upvotes,
        downvotes: response.downvotes,
        message: 'Голос учтен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async removeVote(id) {
    try {
      const response = await ideasAPI.removeVote(id)

      // Update cache
      const cacheKey = `idea_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.upvotes = response.upvotes
        cached.downvotes = response.downvotes
        cached.userVote = null
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        upvotes: response.upvotes,
        downvotes: response.downvotes,
        message: 'Голос снят'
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

  async getComments(ideaId, params = {}) {
    try {
      const response = await ideasAPI.getComments(ideaId, params)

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

  async addComment(ideaId, commentData) {
    try {
      if (!commentData.content || commentData.content.trim().length === 0) {
        return {
          success: false,
          error: 'Комментарий не может быть пустым'
        }
      }

      const response = await ideasAPI.addComment(ideaId, commentData)

      // Update cache
      const cacheKey = `idea_${ideaId}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.commentsCount = (cached.commentsCount || 0) + 1
        this.setCache(cacheKey, cached)
      }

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

  async updateComment(ideaId, commentId, content) {
    try {
      const response = await ideasAPI.updateComment(ideaId, commentId, { content })

      return {
        success: true,
        comment: response.comment,
        message: 'Комментарий обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteComment(ideaId, commentId) {
    try {
      await ideasAPI.deleteComment(ideaId, commentId)

      // Update cache
      const cacheKey = `idea_${ideaId}`
      const cached = this.getFromCache(cacheKey)
      if (cached && cached.commentsCount > 0) {
        cached.commentsCount--
        this.setCache(cacheKey, cached)
      }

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
  // BOOKMARKS
  // ===========================

  async bookmarkIdea(id) {
    try {
      const response = await ideasAPI.bookmark(id)

      // Update cache
      const cacheKey = `idea_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.isBookmarked = true
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        message: 'Идея добавлена в закладки'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async unbookmarkIdea(id) {
    try {
      await ideasAPI.unbookmark(id)

      // Update cache
      const cacheKey = `idea_${id}`
      const cached = this.getFromCache(cacheKey)
      if (cached) {
        cached.isBookmarked = false
        this.setCache(cacheKey, cached)
      }

      return {
        success: true,
        message: 'Идея удалена из закладок'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getBookmarkedIdeas(params = {}) {
    try {
      const response = await ideasAPI.getBookmarked(params)

      return {
        success: true,
        ideas: response.ideas,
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

  // ===========================
  // STATUS MANAGEMENT
  // ===========================

  async updateStatus(ideaId, status) {
    try {
      const validStatuses = ['draft', 'published', 'in_progress', 'completed', 'rejected']
      
      if (!validStatuses.includes(status)) {
        return {
          success: false,
          error: 'Недопустимый статус идеи'
        }
      }

      const response = await ideasAPI.updateStatus(ideaId, status)

      // Clear cache
      this.removeFromCache(`idea_${ideaId}`)
      this.clearCache()

      return {
        success: true,
        idea: response.idea,
        message: 'Статус идеи обновлен'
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
  // COLLABORATION
  // ===========================

  async addCollaborator(ideaId, userId) {
    try {
      const response = await ideasAPI.addCollaborator(ideaId, userId)

      this.removeFromCache(`idea_${ideaId}`)

      return {
        success: true,
        collaborators: response.collaborators,
        message: 'Соавтор добавлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async removeCollaborator(ideaId, userId) {
    try {
      await ideasAPI.removeCollaborator(ideaId, userId)

      this.removeFromCache(`idea_${ideaId}`)

      return {
        success: true,
        message: 'Соавтор удален'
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
  // TAGS & CATEGORIES
  // ===========================

  async getIdeasByCategory(category, params = {}) {
    try {
      const response = await ideasAPI.getAll({
        ...params,
        category
      })

      return {
        success: true,
        ideas: response.ideas,
        total: response.total,
        category
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getIdeasByTag(tag, params = {}) {
    try {
      const response = await ideasAPI.getByTag(tag, params)

      return {
        success: true,
        ideas: response.ideas,
        total: response.total,
        tag
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getPopularTags(limit = 20) {
    try {
      const cacheKey = `popular_tags_${limit}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          tags: cached,
          cached: true
        }
      }

      const response = await ideasAPI.getPopularTags(limit)

      this.setCache(cacheKey, response.tags)

      return {
        success: true,
        tags: response.tags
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
  // CONVERT TO PROJECT
  // ===========================

  async convertToProject(ideaId, projectData = {}) {
    try {
      const response = await api.post(`/ideas/${ideaId}/convert`, projectData)

      this.removeFromCache(`idea_${ideaId}`)

      return {
        success: true,
        project: response.data.project,
        message: 'Идея преобразована в проект'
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

  validateIdeaData(data, isUpdate = false) {
    const errors = {}

    if (!isUpdate || data.title !== undefined) {
      if (!data.title || data.title.trim().length === 0) {
        errors.title = 'Название идеи обязательно'
      } else if (data.title.length < 5) {
        errors.title = 'Название должно содержать минимум 5 символов'
      } else if (data.title.length > 200) {
        errors.title = 'Название не должно превышать 200 символов'
      }
    }

    if (!isUpdate || data.description !== undefined) {
      if (!data.description || data.description.trim().length === 0) {
        errors.description = 'Описание идеи обязательно'
      } else if (data.description.length < 20) {
        errors.description = 'Описание должно содержать минимум 20 символов'
      } else if (data.description.length > 5000) {
        errors.description = 'Описание не должно превышать 5000 символов'
      }
    }

    if (!isUpdate || data.category !== undefined) {
      if (!data.category) {
        errors.category = 'Категория идеи обязательна'
      }
    }

    if (data.tags) {
      if (!Array.isArray(data.tags)) {
        errors.tags = 'Теги должны быть массивом'
      } else if (data.tags.length > 10) {
        errors.tags = 'Максимум 10 тегов'
      } else if (data.tags.some(tag => tag.length > 30)) {
        errors.tags = 'Каждый тег не должен превышать 30 символов'
      }
    }

    if (data.targetAudience && data.targetAudience.length > 500) {
      errors.targetAudience = 'Целевая аудитория не должна превышать 500 символов'
    }

    if (data.problemStatement && data.problemStatement.length > 1000) {
      errors.problemStatement = 'Описание проблемы не должно превышать 1000 символов'
    }

    if (data.solution && data.solution.length > 2000) {
      errors.solution = 'Описание решения не должно превышать 2000 символов'
    }

    if (data.marketSize && data.marketSize.length > 500) {
      errors.marketSize = 'Размер рынка не должен превышать 500 символов'
    }

    if (data.competitors && data.competitors.length > 1000) {
      errors.competitors = 'Описание конкурентов не должно превышать 1000 символов'
    }

    if (data.businessModel && data.businessModel.length > 1000) {
      errors.businessModel = 'Бизнес-модель не должна превышать 1000 символов'
    }

    return {
      isValid: Object.keys(errors).length === 0,
      errors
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

  calculateIdeaScore(idea) {
    const upvotes = idea.upvotes || 0
    const downvotes = idea.downvotes || 0
        const comments = idea.commentsCount || 0
    const views = idea.views || 0
    
    // Wilson score for upvotes/downvotes
    const total = upvotes + downvotes
    let wilsonScore = 0
    
    if (total > 0) {
      const p = upvotes / total
      const z = 1.96 // 95% confidence
      wilsonScore = (p + z*z/(2*total) - z * Math.sqrt((p*(1-p)+z*z/(4*total))/total))/(1+z*z/total)
    }
    
    // Final score calculation
    const score = (
      wilsonScore * 100 +
      upvotes * 2 +
      comments * 5 +
      views * 0.1
    )
    
    return Math.round(score)
  }

  getIdeaStatusLabel(status) {
    const labels = {
      draft: 'Черновик',
      published: 'Опубликована',
      in_progress: 'В разработке',
      completed: 'Реализована',
      rejected: 'Отклонена',
      archived: 'Архивирована'
    }
    return labels[status] || status
  }

  getIdeaStatusColor(status) {
    const colors = {
      draft: 'gray',
      published: 'blue',
      in_progress: 'yellow',
      completed: 'green',
      rejected: 'red',
      archived: 'gray'
    }
    return colors[status] || 'gray'
  }

  formatIdeaDate(date) {
    if (!date) return 'Не указана'

    return new Date(date).toLocaleDateString('ru-RU', {
      year: 'numeric',
      month: 'long',
      day: 'numeric'
    })
  }

  getIdeaAgeLabel(createdAt) {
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

  isIdeaOwner(idea, userId) {
    return idea.author?._id === userId || idea.author?.id === userId
  }

  isIdeaCollaborator(idea, userId) {
    return idea.collaborators?.some(c => 
      c._id === userId || c.id === userId
    ) || false
  }

  canEditIdea(idea, userId) {
    return this.isIdeaOwner(idea, userId) || this.isIdeaCollaborator(idea, userId)
  }

  canDeleteIdea(idea, userId) {
    return this.isIdeaOwner(idea, userId)
  }

  getNetVotes(idea) {
    return (idea.upvotes || 0) - (idea.downvotes || 0)
  }

  getVotePercentage(idea) {
    const upvotes = idea.upvotes || 0
    const downvotes = idea.downvotes || 0
    const total = upvotes + downvotes
    
    if (total === 0) return 0
    
    return Math.round((upvotes / total) * 100)
  }

  sortIdeasByPopularity(ideas) {
    return [...ideas].sort((a, b) => {
      const scoreA = this.calculateIdeaScore(a)
      const scoreB = this.calculateIdeaScore(b)
      return scoreB - scoreA
    })
  }

  sortIdeasByDate(ideas, order = 'desc') {
    return [...ideas].sort((a, b) => {
      const dateA = new Date(a.createdAt)
      const dateB = new Date(b.createdAt)
      return order === 'desc' ? dateB - dateA : dateA - dateB
    })
  }

  sortIdeasByVotes(ideas, order = 'desc') {
    return [...ideas].sort((a, b) => {
      const votesA = this.getNetVotes(a)
      const votesB = this.getNetVotes(b)
      return order === 'desc' ? votesB - votesA : votesA - votesB
    })
  }

  filterIdeasByStatus(ideas, status) {
    return ideas.filter(i => i.status === status)
  }

  filterIdeasByCategory(ideas, category) {
    return ideas.filter(i => i.category === category)
  }

  filterIdeasByTags(ideas, tags) {
    return ideas.filter(i => 
      tags.some(tag => i.tags?.includes(tag))
    )
  }

  searchIdeasLocally(ideas, query) {
    const lowerQuery = query.toLowerCase()
    return ideas.filter(i => 
      i.title.toLowerCase().includes(lowerQuery) ||
      i.description.toLowerCase().includes(lowerQuery) ||
      i.tags?.some(tag => tag.toLowerCase().includes(lowerQuery))
    )
  }

  groupIdeasByCategory(ideas) {
    return ideas.reduce((groups, idea) => {
      const category = idea.category || 'Uncategorized'
      if (!groups[category]) {
        groups[category] = []
      }
      groups[category].push(idea)
      return groups
    }, {})
  }

  groupIdeasByStatus(ideas) {
    return ideas.reduce((groups, idea) => {
      const status = idea.status || 'draft'
      if (!groups[status]) {
        groups[status] = []
      }
      groups[status].push(idea)
      return groups
    }, {})
  }

  generateIdeaSlug(title) {
    return title
      .toLowerCase()
      .replace(/[^a-zа-я0-9\s-]/g, '')
      .replace(/\s+/g, '-')
      .replace(/-+/g, '-')
      .trim()
  }

  getIdeaTags(idea) {
    return idea.tags || []
  }

  addIdeaTag(idea, tag) {
    if (!idea.tags) idea.tags = []
    if (!idea.tags.includes(tag)) {
      idea.tags.push(tag)
    }
    return idea.tags
  }

  removeIdeaTag(idea, tag) {
    if (!idea.tags) return []
    idea.tags = idea.tags.filter(t => t !== tag)
    return idea.tags
  }

  exportIdeaToJSON(idea) {
    return JSON.stringify(idea, null, 2)
  }

  exportIdeasToCSV(ideas) {
    if (!ideas || ideas.length === 0) return ''

    const headers = ['Title', 'Category', 'Status', 'Upvotes', 'Downvotes', 'Comments', 'Views', 'Created']
    const rows = ideas.map(i => [
      i.title,
      i.category,
      i.status,
      i.upvotes || 0,
      i.downvotes || 0,
      i.commentsCount || 0,
      i.views || 0,
      this.formatIdeaDate(i.createdAt)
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

  getIdeaStats(idea) {
    return {
      score: this.calculateIdeaScore(idea),
      upvotes: idea.upvotes || 0,
      downvotes: idea.downvotes || 0,
      netVotes: this.getNetVotes(idea),
      votePercentage: this.getVotePercentage(idea),
      comments: idea.commentsCount || 0,
      views: idea.views || 0,
      bookmarks: idea.bookmarksCount || 0,
      collaborators: idea.collaborators?.length || 0,
      age: this.getIdeaAgeLabel(idea.createdAt),
      isPublished: idea.status === 'published',
      isInProgress: idea.status === 'in_progress',
      isCompleted: idea.status === 'completed'
    }
  }

  getPortfolioStats(ideas) {
    const total = ideas.length
    const published = ideas.filter(i => i.status === 'published').length
    const inProgress = ideas.filter(i => i.status === 'in_progress').length
    const completed = ideas.filter(i => i.status === 'completed').length
    const draft = ideas.filter(i => i.status === 'draft').length

    const totalUpvotes = ideas.reduce((sum, i) => sum + (i.upvotes || 0), 0)
    const totalDownvotes = ideas.reduce((sum, i) => sum + (i.downvotes || 0), 0)
    const totalComments = ideas.reduce((sum, i) => sum + (i.commentsCount || 0), 0)
    const totalViews = ideas.reduce((sum, i) => sum + (i.views || 0), 0)

    const categories = [...new Set(ideas.map(i => i.category))].length
    const tags = [...new Set(ideas.flatMap(i => i.tags || []))].length

    return {
      total,
      published,
      inProgress,
      completed,
      draft,
      totalUpvotes,
      totalDownvotes,
      totalComments,
      totalViews,
      categories,
      tags,
      averageUpvotes: total > 0 ? Math.round(totalUpvotes / total) : 0,
      averageComments: total > 0 ? Math.round(totalComments / total) : 0,
      averageViews: total > 0 ? Math.round(totalViews / total) : 0,
      successRate: total > 0 ? Math.round((completed / total) * 100) : 0
    }
  }

  // ===========================
  // ADVANCED FILTERS
  // ===========================

  applyAdvancedFilters(ideas, filters) {
    let filtered = [...ideas]
    
    // Filter by status
    if (filters.status && filters.status.length > 0) {
      filtered = filtered.filter(i => filters.status.includes(i.status))
    }
    
    // Filter by category
    if (filters.category && filters.category.length > 0) {
      filtered = filtered.filter(i => filters.category.includes(i.category))
    }
    
    // Filter by tags
    if (filters.tags && filters.tags.length > 0) {
      filtered = filtered.filter(i => 
        filters.tags.some(tag => i.tags?.includes(tag))
      )
    }
    
    // Filter by votes range
    if (filters.votesMin !== undefined || filters.votesMax !== undefined) {
      filtered = filtered.filter(i => {
        const votes = this.getNetVotes(i)
        const min = filters.votesMin || -Infinity
        const max = filters.votesMax || Infinity
        return votes >= min && votes <= max
      })
    }
    
    // Filter by date range
    if (filters.dateFrom || filters.dateTo) {
      filtered = filtered.filter(i => {
        const created = new Date(i.createdAt)
        const from = filters.dateFrom ? new Date(filters.dateFrom) : new Date(0)
        const to = filters.dateTo ? new Date(filters.dateTo) : new Date()
        return created >= from && created <= to
      })
    }
    
    // Filter by author
    if (filters.authorId) {
      filtered = filtered.filter(i => 
        i.author?._id === filters.authorId || i.author?.id === filters.authorId
      )
    }
    
    // Filter by collaborators
    if (filters.hasCollaborators !== undefined) {
      filtered = filtered.filter(i => {
        const hasCollab = (i.collaborators?.length || 0) > 0
        return hasCollab === filters.hasCollaborators
      })
    }
    
    // Sort
    if (filters.sortBy) {
      filtered = this.sortIdeas(filtered, filters.sortBy, filters.sortOrder || 'desc')
    }
    
    return filtered
  }

  sortIdeas(ideas, sortBy, order = 'desc') {
    const sorted = [...ideas]
    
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
        
      case 'votes':
        sorted.sort((a, b) => compareValues(
          this.getNetVotes(a),
          this.getNetVotes(b)
        ))
        break
        
      case 'upvotes':
        sorted.sort((a, b) => compareValues(a.upvotes || 0, b.upvotes || 0))
        break
        
      case 'comments':
        sorted.sort((a, b) => compareValues(
          a.commentsCount || 0,
          b.commentsCount || 0
        ))
        break
        
      case 'views':
        sorted.sort((a, b) => compareValues(a.views || 0, b.views || 0))
        break
        
      case 'popularity':
      case 'score':
        sorted.sort((a, b) => compareValues(
          this.calculateIdeaScore(a),
          this.calculateIdeaScore(b)
        ))
        break
        
      default:
        sorted.sort((a, b) => compareValues(
          new Date(a.createdAt).getTime(),
          new Date(b.createdAt).getTime()
        ))
    }
    
    return sorted
  }

  // ===========================
  // AGGREGATION
  // ===========================

  aggregateIdeaData(ideas) {
    const total = ideas.length
    
    if (total === 0) {
      return {
        total: 0,
        byStatus: {},
        byCategory: {},
        totalUpvotes: 0,
        totalDownvotes: 0,
        totalComments: 0,
        totalViews: 0
      }
    }
    
    // Group by status
    const byStatus = ideas.reduce((acc, i) => {
      const status = i.status || 'draft'
      acc[status] = (acc[status] || 0) + 1
      return acc
    }, {})
    
    // Group by category
    const byCategory = ideas.reduce((acc, i) => {
      const category = i.category || 'Uncategorized'
      acc[category] = (acc[category] || 0) + 1
      return acc
    }, {})
    
    const totalUpvotes = ideas.reduce((sum, i) => sum + (i.upvotes || 0), 0)
    const totalDownvotes = ideas.reduce((sum, i) => sum + (i.downvotes || 0), 0)
    const totalComments = ideas.reduce((sum, i) => sum + (i.commentsCount || 0), 0)
    const totalViews = ideas.reduce((sum, i) => sum + (i.views || 0), 0)
    
    return {
      total,
      byStatus,
      byCategory,
      totalUpvotes,
      totalDownvotes,
      totalComments,
      totalViews,
      averageUpvotes: Math.round(totalUpvotes / total),
      averageDownvotes: Math.round(totalDownvotes / total),
      averageComments: Math.round(totalComments / total),
      averageViews: Math.round(totalViews / total)
    }
  }

  getIdeaTrends(ideas, days = 30) {
    const now = new Date()
    const startDate = new Date(now.getTime() - days * 24 * 60 * 60 * 1000)
    
    // Ideas created in the period
    const recentIdeas = ideas.filter(i => 
      new Date(i.createdAt) >= startDate
    )
    
    // Group by day
    const byDay = {}
    recentIdeas.forEach(i => {
      const day = new Date(i.createdAt).toISOString().split('T')[0]
      byDay[day] = (byDay[day] || 0) + 1
    })
    
    // Calculate trend
    const values = Object.values(byDay)
    const trend = values.length > 1 ? 
      (values[values.length - 1] - values[0]) / values[0] * 100 : 0
    
    return {
      period: days,
      newIdeas: recentIdeas.length,
      byDay,
      trend: Math.round(trend),
      averagePerDay: Math.round(recentIdeas.length / days)
    }
  }

  getTopPerformers(ideas, metric = 'votes', limit = 10) {
    let sorted = [...ideas]
    
    switch (metric) {
      case 'votes':
        sorted.sort((a, b) => this.getNetVotes(b) - this.getNetVotes(a))
        break
      case 'upvotes':
        sorted.sort((a, b) => (b.upvotes || 0) - (a.upvotes || 0))
        break
      case 'comments':
        sorted.sort((a, b) => (b.commentsCount || 0) - (a.commentsCount || 0))
        break
      case 'views':
        sorted.sort((a, b) => (b.views || 0) - (a.views || 0))
        break
      case 'score':
        sorted.sort((a, b) => this.calculateIdeaScore(b) - this.calculateIdeaScore(a))
        break
      default:
        sorted.sort((a, b) => this.getNetVotes(b) - this.getNetVotes(a))
    }
    
    return sorted.slice(0, limit)
  }

  getCategoryDistribution(ideas) {
    const distribution = ideas.reduce((acc, i) => {
      const category = i.category || 'Uncategorized'
      if (!acc[category]) {
        acc[category] = {
          count: 0,
          upvotes: 0,
          views: 0,
          ideas: []
        }
      }
      acc[category].count++
      acc[category].upvotes += i.upvotes || 0
      acc[category].views += i.views || 0
      acc[category].ideas.push(i._id || i.id)
      return acc
    }, {})
    
    // Calculate percentages
    const total = ideas.length
    Object.keys(distribution).forEach(category => {
      distribution[category].percentage = Math.round(
        (distribution[category].count / total) * 100
      )
    })
    
    return distribution
  }

  getTagsCloud(ideas, minCount = 1) {
    const tagsCount = {}
    
    ideas.forEach(i => {
      if (i.tags) {
        i.tags.forEach(tag => {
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
        weight: count / ideas.length
      }))
      .sort((a, b) => b.count - a.count)
    
    return filtered
  }

  // ===========================
  // SEARCH UTILITIES
  // ===========================

  highlightSearchTerm(text, searchTerm) {
    if (!searchTerm || !text) return text
    
    const regex = new RegExp(`(${searchTerm})`, 'gi')
    return text.replace(regex, '<mark>$1</mark>')
  }

  getSearchSuggestions(ideas, query, limit = 5) {
    if (!query || query.length < 2) return []
    
    const lowerQuery = query.toLowerCase()
    const suggestions = new Set()
    
    ideas.forEach(idea => {
      // Check title
      if (idea.title.toLowerCase().includes(lowerQuery)) {
        suggestions.add(idea.title)
      }
      
      // Check tags
      if (idea.tags) {
        idea.tags.forEach(tag => {
          if (tag.toLowerCase().includes(lowerQuery)) {
            suggestions.add(tag)
          }
        })
      }
      
      // Check category
      if (idea.category && idea.category.toLowerCase().includes(lowerQuery)) {
        suggestions.add(idea.category)
      }
    })
    
    return Array.from(suggestions).slice(0, limit)
  }

  fuzzySearch(ideas, query, threshold = 0.6) {
    if (!query || query.length < 2) return []
    
    const lowerQuery = query.toLowerCase()
    
    const results = ideas.map(idea => {
      const searchText = [
        idea.title,
        idea.description,
        idea.category,
        ...(idea.tags || [])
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
      
      return { idea, score }
    })
    
    return results
      .filter(r => r.score >= threshold)
      .sort((a, b) => b.score - a.score)
      .map(r => r.idea)
  }

  // ===========================
  // SIMILAR IDEAS
  // ===========================

  getSimilarIdeas(idea, allIdeas, limit = 5) {
    // Calculate similarity based on tags and category
    const similarities = allIdeas
      .filter(i => i._id !== idea._id && i.id !== idea.id)
      .map(i => {
        let score = 0
        
        // Same category
        if (i.category === idea.category) {
          score += 10
        }
        
        // Common tags
        const commonTags = (i.tags || []).filter(tag => 
          (idea.tags || []).includes(tag)
        )
        score += commonTags.length * 5
        
        // Similar vote ratio
        const thisRatio = this.getVotePercentage(idea)
        const otherRatio = this.getVotePercentage(i)
        const ratioDiff = Math.abs(thisRatio - otherRatio)
        if (ratioDiff <= 20) {
          score += 3
        }
        
        return { idea: i, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
    
    return similarities.map(s => s.idea)
  }

  // ===========================
  // RECOMMENDATIONS
  // ===========================

  getRecommendedIdeas(userProfile, allIdeas, limit = 10) {
    const { interests, likedCategories, likedTags, viewedIdeas } = userProfile
    
    const scored = allIdeas
      .filter(idea => !viewedIdeas?.includes(idea._id || idea.id))
      .map(idea => {
        let score = 0
        
        // Match interests
        if (interests?.includes(idea.category)) {
          score += 20
        }
        
        // Match liked categories
        if (likedCategories?.includes(idea.category)) {
          score += 15
        }
        
        // Match liked tags
        const matchedTags = (idea.tags || []).filter(tag => 
          likedTags?.includes(tag)
        )
        score += matchedTags.length * 10
        
        // Popularity boost
        score += this.calculateIdeaScore(idea) * 0.1
        
        return { idea, score }
      })
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
    
    return scored.map(s => s.idea)
  }

  getPersonalizedFeed(userId, allIdeas, userInteractions = {}) {
    const { bookmarks = [], voted = [], commented = [] } = userInteractions
    
    // Score ideas based on user behavior
    const scored = allIdeas.map(idea => {
      let score = this.calculateIdeaScore(idea)
      
      // Boost ideas in categories user interacted with
      if (bookmarks.some(b => b.category === idea.category)) {
        score *= 1.5
      }
      
      if (voted.some(v => v.category === idea.category)) {
        score *= 1.3
      }
      
      if (commented.some(c => c.category === idea.category)) {
        score *= 1.4
      }
      
      // Penalize old ideas
      const ageInDays = (Date.now() - new Date(idea.createdAt)) / (1000 * 60 * 60 * 24)
      if (ageInDays > 30) {
        score *= 0.8
      }
      
      return { idea, score }
    })
    
    return scored
      .sort((a, b) => b.score - a.score)
      .map(s => s.idea)
  }

  // ===========================
  // INSIGHTS
  // ===========================

  getIdeaInsights(idea) {
    const insights = []
    
    const stats = this.getIdeaStats(idea)
    const votePercentage = stats.votePercentage
    const netVotes = stats.netVotes
    
    // Popularity insights
    if (votePercentage >= 80) {
      insights.push({
        type: 'success',
        category: 'popularity',
        message: 'Идея получает отличные отзывы!'
      })
    } else if (votePercentage < 50) {
      insights.push({
        type: 'warning',
        category: 'popularity',
        message: 'Идея вызывает смешанные реакции'
      })
    }
    
    // Engagement insights
    if (stats.comments > 20) {
      insights.push({
        type: 'success',
        category: 'engagement',
        message: 'Высокая активность в обсуждении'
      })
    } else if (stats.views > 100 && stats.comments < 5) {
      insights.push({
        type: 'info',
        category: 'engagement',
        message: 'Много просмотров, но мало комментариев. Попробуйте задать вопросы сообществу.'
      })
    }
    
    // Status insights
    if (idea.status === 'published' && netVotes > 50) {
      insights.push({
        type: 'success',
        category: 'status',
        message: 'Идея готова к реализации!'
      })
    }
    
    if (idea.status === 'draft') {
      insights.push({
        type: 'info',
        category: 'status',
        message: 'Опубликуйте идею, чтобы получить обратную связь'
      })
    }
    
    // Age insights
    const ageInDays = (Date.now() - new Date(idea.createdAt)) / (1000 * 60 * 60 * 24)
    if (ageInDays > 90 && idea.status === 'published') {
      insights.push({
        type: 'info',
        category: 'age',
        message: 'Давняя идея. Возможно, стоит обновить информацию.'
      })
    }
    
    return insights
  }

  // ===========================
  // EXPORT / IMPORT
  // ===========================

  exportIdea(idea) {
    const exportData = {
      title: idea.title,
      description: idea.description,
      category: idea.category,
      tags: idea.tags,
      problemStatement: idea.problemStatement,
      solution: idea.solution,
      targetAudience: idea.targetAudience,
      marketSize: idea.marketSize,
      competitors: idea.competitors,
      businessModel: idea.businessModel,
      exportedAt: new Date().toISOString()
    }
    
    return exportData
  }

  exportIdeaAsMarkdown(idea) {
    const markdown = `# ${idea.title}

## Описание
${idea.description}

## Категория
${idea.category}

## Теги
${idea.tags?.join(', ') || 'Нет тегов'}

${idea.problemStatement ? `## Проблема\n${idea.problemStatement}\n` : ''}
${idea.solution ? `## Решение\n${idea.solution}\n` : ''}
${idea.targetAudience ? `## Целевая аудитория\n${idea.targetAudience}\n` : ''}
${idea.marketSize ? `## Размер рынка\n${idea.marketSize}\n` : ''}
${idea.competitors ? `## Конкуренты\n${idea.competitors}\n` : ''}
${idea.businessModel ? `## Бизнес-модель\n${idea.businessModel}\n` : ''}

## Статистика
- Голоса: ${this.getNetVotes(idea)} (${idea.upvotes || 0} 👍 / ${idea.downvotes || 0} 👎)
- Комментариев: ${idea.commentsCount || 0}
- Просмотров: ${idea.views || 0}

---
Создано: ${this.formatIdeaDate(idea.createdAt)}
`
    
    return markdown
  }

  downloadIdeaReport(idea, format = 'json') {
    const filename = `idea-${idea._id || idea.id}-report.${format}`
    
    if (format === 'json') {
      const data = this.exportIdea(idea)
      const dataStr = JSON.stringify(data, null, 2)
      const dataBlob = new Blob([dataStr], { type: 'application/json' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
    } else if (format === 'md') {
      const markdown = this.exportIdeaAsMarkdown(idea)
      const dataBlob = new Blob([markdown], { type: 'text/markdown' })
      const url = URL.createObjectURL(dataBlob)
      const link = document.createElement('a')
      link.href = url
      link.download = filename
      link.click()
      URL.revokeObjectURL(url)
    }
  }

  // ===========================
  // NOTIFICATIONS
  // ===========================

  getIdeaNotifications(idea, userId) {
    const notifications = []
    
    const isOwner = this.isIdeaOwner(idea, userId)
    
    if (!isOwner) {
      return notifications
    }
    
    // New comments notification
    if (idea.unreadComments > 0) {
      notifications.push({
        type: 'info',
        priority: 'medium',
        message: `У идеи "${idea.title}" ${idea.unreadComments} новых комментариев`
      })
    }
    
    // Milestone notification
    const upvotes = idea.upvotes || 0
    if (upvotes >= 50 && !idea.milestoneNotified?.['50_upvotes']) {
      notifications.push({
        type: 'success',
        priority: 'high',
        message: `Поздравляем! Идея "${idea.title}" набрала 50+ голосов!`
      })
    }
    
    if (upvotes >= 100 && !idea.milestoneNotified?.['100_upvotes']) {
      notifications.push({
        type: 'success',
        priority: 'high',
        message: `Отлично! Идея "${idea.title}" набрала 100+ голосов!`
      })
    }
    
    // Status change suggestion
    if (idea.status === 'published' && upvotes > 30 && !idea.statusChangeNotified) {
      notifications.push({
        type: 'info',
        priority: 'low',
        message: `Идея "${idea.title}" популярна. Возможно, пора перевести её в статус "В разработке"?`
      })
    }
    
    return notifications
  }

  // ===========================
  // URL UTILITIES
  // ===========================

  generateIdeaUrl(idea, absolute = false) {
    const slug = this.generateIdeaSlug(idea.title)
    const path = `/ideas/${idea._id || idea.id}/${slug}`
    
    if (absolute) {
      return `${window.location.origin}${path}`
    }
    
    return path
  }

  parseIdeaUrl(url) {
    const match = url.match(/\/ideas\/([^\/]+)(?:\/([^\/]+))?/)
    
    if (!match) return null
    
    return {
      ideaId: match[1],
      slug: match[2] || null
    }
  }

  // ===========================
  // CLIPBOARD
  // ===========================

  async copyIdeaToClipboard(idea) {
    try {
      const ideaData = this.exportIdea(idea)
      
      await navigator.clipboard.writeText(JSON.stringify(ideaData, null, 2))
      
      return {
        success: true,
        message: 'Данные идеи скопированы в буфер обмена'
      }
    } catch (error) {
      return {
        success: false,
        error: 'Не удалось скопировать данные'
      }
    }
  }

  async copyIdeaLinkToClipboard(idea) {
    try {
      const url = this.generateIdeaUrl(idea, true)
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
  // SHARE
  // ===========================

  async shareIdea(idea, platform = 'twitter') {
    const url = this.generateIdeaUrl(idea, true)
    const text = `Интересная идея: ${idea.title}`
    
    const shareUrls = {
      twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}&url=${encodeURIComponent(url)}`,
      facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
      linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
      telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(text)}`,
      whatsapp: `https://wa.me/?text=${encodeURIComponent(text + ' ' + url)}`,
      vk: `https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(text)}`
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
          title: idea.title,
          text: idea.description.substring(0, 200),
          url
        })
        return { success: true }
      } catch (error) {
        return { success: false, error: error.message }
      }
    }
    
    return { success: false, error: 'Платформа не поддерживается' }
  }

  // ===========================
  // COLLABORATION INVITES
  // ===========================

  generateCollaborationInvite(idea, role = 'collaborator') {
    const baseUrl = window.location.origin
    const token = btoa(JSON.stringify({
      ideaId: idea._id || idea.id,
      role,
      timestamp: Date.now()
    }))
    return `${baseUrl}/ideas/invite/${token}`
  }

  parseCollaborationInvite(token) {
    try {
      return JSON.parse(atob(token))
    } catch (error) {
      console.error('Invalid invite token:', error)
      return null
    }
  }

  // ===========================
  // VALIDATION
  // ===========================

  validateIdeaCompletion(idea) {
    const issues = []
    
    if (!idea.title || idea.title.length < 5) {
      issues.push('Название слишком короткое')
    }
    
    if (!idea.description || idea.description.length < 20) {
      issues.push('Описание слишком короткое')
    }
    
    if (!idea.category) {
      issues.push('Не выбрана категория')
    }
    
    if (!idea.tags || idea.tags.length === 0) {
      issues.push('Не добавлены теги')
    }
    
    if (!idea.problemStatement) {
      issues.push('Не описана проблема')
    }
    
    if (!idea.solution) {
      issues.push('Не описано решение')
    }
    
    if (!idea.targetAudience) {
      issues.push('Не указана целевая аудитория')
    }
    
    const completionPercentage = Math.round(
      ((7 - issues.length) / 7) * 100
    )
    
    return {
      isComplete: issues.length === 0,
      completionPercentage,
      issues
    }
  }

  // ===========================
  // ANALYTICS
  // ===========================

  trackIdeaView(ideaId) {
    // Track locally
    const views = JSON.parse(localStorage.getItem('ideaViews') || '{}')
    views[ideaId] = {
      count: (views[ideaId]?.count || 0) + 1,
      lastViewed: Date.now()
    }
    localStorage.setItem('ideaViews', JSON.stringify(views))
    
    // Send to backend
    try {
      api.post(`/ideas/${ideaId}/view`)
    } catch (error) {
      console.error('Failed to track view:', error)
    }
  }

  getViewHistory() {
    return JSON.parse(localStorage.getItem('ideaViews') || '{}')
  }

  clearViewHistory() {
    localStorage.removeItem('ideaViews')
  }

  // ===========================
  // ACTIVITY TRACKING
  // ===========================

  trackIdeaActivity(idea, action, userId) {
    const activity = {
      ideaId: idea._id || idea.id,
      userId,
      action,
      timestamp: new Date().toISOString(),
      metadata: {
        ideaTitle: idea.title,
        ideaStatus: idea.status
      }
    }
    
    // Store in localStorage
    const activities = JSON.parse(localStorage.getItem('ideaActivities') || '[]')
    activities.push(activity)
    
    // Keep only last 100 activities
    if (activities.length > 100) {
      activities.shift()
    }
    
    localStorage.setItem('ideaActivities', JSON.stringify(activities))
    
    return activity
  }

  getRecentActivities(limit = 10) {
    const activities = JSON.parse(localStorage.getItem('ideaActivities') || '[]')
    return activities.slice(-limit).reverse()
  }

  // ===========================
  // OFFLINE SUPPORT
  // ===========================

  cacheIdeaForOffline(idea) {
    try {
      const cached = JSON.parse(localStorage.getItem('offlineIdeas') || '{}')
      cached[idea._id || idea.id] = {
        idea,
        cachedAt: Date.now()
      }
      localStorage.setItem('offlineIdeas', JSON.stringify(cached))
      return true
    } catch (error) {
      console.error('Error caching idea:', error)
      return false
    }
  }

  getOfflineIdea(ideaId) {
    try {
      const cached = JSON.parse(localStorage.getItem('offlineIdeas') || '{}')
      const item = cached[ideaId]
      
      if (!item) return null
      
      // Check if cache is still valid (24 hours)
      const maxAge = 24 * 60 * 60 * 1000
      if (Date.now() - item.cachedAt > maxAge) {
        return null
      }
      
      return item.idea
    } catch (error) {
      console.error('Error getting offline idea:', error)
      return null
    }
  }

  clearOfflineCache() {
    try {
      localStorage.removeItem('offlineIdeas')
      return true
    } catch (error) {
      console.error('Error clearing offline cache:', error)
      return false
    }
  }

  queueOfflineChange(type, ideaId, data) {
    try {
      const pending = JSON.parse(localStorage.getItem('pendingIdeaChanges') || '[]')
      pending.push({
        type,
        ideaId,
        data,
        timestamp: Date.now()
      })
      localStorage.setItem('pendingIdeaChanges', JSON.stringify(pending))
      return true
    } catch (error) {
      console.error('Error queuing offline change:', error)
      return false
    }
  }

  async syncOfflineChanges() {
    try {
      const pendingChanges = JSON.parse(localStorage.getItem('pendingIdeaChanges') || '[]')
      
      if (pendingChanges.length === 0) {
        return { success: true, synced: 0 }
      }
      
      const results = []
      
      for (const change of pendingChanges) {
        try {
          let result
          switch (change.type) {
            case 'create':
              result = await this.createIdea(change.data)
              break
            case 'update':
              result = await this.updateIdea(change.ideaId, change.data)
              break
            case 'delete':
              result = await this.deleteIdea(change.ideaId)
              break
            case 'vote':
              result = await this.upvoteIdea(change.ideaId)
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
      
      localStorage.setItem('pendingIdeaChanges', JSON.stringify(failedChanges))
      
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

  // ===========================
  // REAL-TIME UPDATES
  // ===========================

  subscribeToIdeaUpdates(ideaId, callback) {
    // This would connect to WebSocket for real-time updates
    const eventName = `idea:${ideaId}:update`
    
    const handler = (event) => {
      callback(event.detail)
    }
    
    window.addEventListener(eventName, handler)
    
    // Return unsubscribe function
    return () => {
      window.removeEventListener(eventName, handler)
    }
  }

  emitIdeaUpdate(ideaId, data) {
    const event = new CustomEvent(`idea:${ideaId}:update`, {
      detail: data
    })
    window.dispatchEvent(event)
  }

  // ===========================
  // ERROR HANDLING
  // ===========================

  handleIdeaError(error, context = '') {
    const errorInfo = {
      message: error.message || 'Unknown error',
      code: error.code || 'UNKNOWN_ERROR',
      context,
      timestamp: new Date().toISOString(),
      stack: error.stack
    }
    
    // Log to console in development
    if (import.meta.env.DEV) {
      console.error('❌ Idea Error:', errorInfo)
    }
    
    // Send to error tracking service
    if (window.errorTracker) {
      window.errorTracker.captureException(error, { context })
    }
    
    // Store in localStorage for debugging
    try {
      const errors = JSON.parse(localStorage.getItem('ideaErrors') || '[]')
      errors.push(errorInfo)
      if (errors.length > 50) errors.shift()
      localStorage.setItem('ideaErrors', JSON.stringify(errors))
    } catch (e) {
      console.error('Failed to store error:', e)
    }
    
    return errorInfo
  }

  getIdeaErrors() {
    try {
      return JSON.parse(localStorage.getItem('ideaErrors') || '[]')
    } catch (error) {
      return []
    }
  }

  clearIdeaErrors() {
    localStorage.removeItem('ideaErrors')
  }

  // ===========================
  // ACCESSIBILITY
  // ===========================

  getIdeaAriaLabel(idea) {
    const netVotes = this.getNetVotes(idea)
    const status = this.getIdeaStatusLabel(idea.status)
    return `${idea.title}, ${status}, ${netVotes} голосов, ${idea.commentsCount || 0} комментариев`
  }

  // ===========================
  // LOCALIZATION
  // ===========================

  localizeIdeaStatus(status, locale = 'ru') {
    const translations = {
      ru: {
        draft: 'Черновик',
        published: 'Опубликована',
        in_progress: 'В разработке',
        completed: 'Реализована',
        rejected: 'Отклонена',
        archived: 'Архивирована'
      },
      en: {
        draft: 'Draft',
        published: 'Published',
        in_progress: 'In Progress',
        completed: 'Completed',
        rejected: 'Rejected',
        archived: 'Archived'
      }
    }
    
    return translations[locale]?.[status] || status
  }

  localizeIdeaCategory(category, locale = 'ru') {
    const translations = {
      ru: {
        'Technology': 'Технологии',
        'Business': 'Бизнес',
        'Social': 'Социальные',
        'Education': 'Образование',
        'Healthcare': 'Здравоохранение',
        'Entertainment': 'Развлечения',
        'Finance': 'Финансы',
        'Environment': 'Экология',
        'Art': 'Искусство',
        'Science': 'Наука'
      },
      en: {
        'Technology': 'Technology',
        'Business': 'Business',
        'Social': 'Social',
        'Education': 'Education',
        'Healthcare': 'Healthcare',
        'Entertainment': 'Entertainment',
        'Finance': 'Finance',
        'Environment': 'Environment',
        'Art': 'Art',
        'Science': 'Science'
      }
    }
    
    return translations[locale]?.[category] || category
  }

  // ===========================
  // BATCH OPERATIONS
  // ===========================

  async batchDeleteIdeas(ideaIds) {
    const results = {
      successful: [],
      failed: []
    }
    
    for (const ideaId of ideaIds) {
      try {
        const result = await this.deleteIdea(ideaId)
        if (result.success) {
          results.successful.push(ideaId)
        } else {
          results.failed.push({ ideaId, error: result.error })
        }
      } catch (error) {
        results.failed.push({ ideaId, error: error.message })
      }
    }
    
    return results
  }

  async batchUpdateStatus(ideaIds, status) {
    const results = {
      successful: [],
      failed: []
    }
    
    for (const ideaId of ideaIds) {
      try {
        const result = await this.updateStatus(ideaId, status)
        if (result.success) {
          results.successful.push(ideaId)
        } else {
          results.failed.push({ ideaId, error: result.error })
        }
      } catch (error) {
        results.failed.push({ ideaId, error: error.message })
      }
    }
    
    return results
  }

  async batchBookmark(ideaIds) {
    const results = {
      successful: [],
      failed: []
    }
    
    for (const ideaId of ideaIds) {
      try {
        const result = await this.bookmarkIdea(ideaId)
        if (result.success) {
          results.successful.push(ideaId)
        } else {
          results.failed.push({ ideaId, error: result.error })
        }
      } catch (error) {
        results.failed.push({ ideaId, error: error.message })
      }
    }
    
    return results
  }

  // ===========================
  // TEMPLATES
  // ===========================

  getIdeaTemplates() {
    return [
      {
        id: 'startup',
        name: 'Стартап',
        description: 'Шаблон для стартап-идеи',
        fields: {
          problemStatement: 'Какую проблему решает ваш стартап?',
          solution: 'Как ваше решение решает эту проблему?',
          targetAudience: 'Кто ваши целевые клиенты?',
          marketSize: 'Какой размер целевого рынка?',
          competitors: 'Кто ваши конкуренты?',
          businessModel: 'Как вы планируете зарабатывать?'
        }
      },
      {
        id: 'product',
        name: 'Продукт',
        description: 'Шаблон для идеи продукта',
        fields: {
          problemStatement: 'Какую проблему решает продукт?',
          solution: 'Описание продукта и его возможностей',
          targetAudience: 'Для кого предназначен продукт?',
          features: 'Ключевые функции продукта'
        }
      },
      {
        id: 'feature',
        name: 'Функция',
        description: 'Шаблон для идеи новой функции',
        fields: {
          problemStatement: 'Какую проблему решает функция?',
          solution: 'Как работает функция?',
          userBenefit: 'Какую пользу получит пользователь?'
        }
      },
      {
        id: 'improvement',
        name: 'Улучшение',
        description: 'Шаблон для идеи улучшения',
        fields: {
          currentSituation: 'Текущая ситуация',
          proposedImprovement: 'Предлагаемое улучшение',
          expectedOutcome: 'Ожидаемый результат'
        }
      }
    ]
  }

  applyTemplate(templateId) {
    const templates = this.getIdeaTemplates()
    const template = templates.find(t => t.id === templateId)
    
    if (!template) return null
    
    return {
      title: '',
      description: '',
      category: '',
      tags: [],
      ...template.fields
    }
  }

  // ===========================
  // DRAFTS AUTO-SAVE
  // ===========================

  saveDraft(ideaData) {
    try {
      const drafts = JSON.parse(localStorage.getItem('ideaDrafts') || '{}')
      const draftId = ideaData._id || ideaData.id || `draft_${Date.now()}`
      
      drafts[draftId] = {
        data: ideaData,
        savedAt: Date.now()
      }
      
      localStorage.setItem('ideaDrafts', JSON.stringify(drafts))
      
      return { success: true, draftId }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  loadDraft(draftId) {
    try {
      const drafts = JSON.parse(localStorage.getItem('ideaDrafts') || '{}')
      const draft = drafts[draftId]
      
      if (!draft) return null
      
      return draft.data
    } catch (error) {
      console.error('Error loading draft:', error)
      return null
    }
  }

  getAllDrafts() {
    try {
      const drafts = JSON.parse(localStorage.getItem('ideaDrafts') || '{}')
      return Object.entries(drafts).map(([id, draft]) => ({
        id,
        ...draft
      }))
    } catch (error) {
      console.error('Error getting drafts:', error)
      return []
    }
  }

  deleteDraft(draftId) {
    try {
      const drafts = JSON.parse(localStorage.getItem('ideaDrafts') || '{}')
      delete drafts[draftId]
      localStorage.setItem('ideaDrafts', JSON.stringify(drafts))
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  clearAllDrafts() {
    try {
      localStorage.removeItem('ideaDrafts')
      return { success: true }
    } catch (error) {
      return { success: false, error: error.message }
    }
  }

  // ===========================
  // MODERATION
  // ===========================

  async reportIdea(ideaId, reason, description) {
    try {
      const response = await api.post(`/ideas/${ideaId}/report`, {
        reason,
        description
      })

      return {
        success: true,
        message: 'Жалоба отправлена'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async flagIdea(ideaId, flagType) {
    try {
      const response = await api.post(`/ideas/${ideaId}/flag`, {
        type: flagType
      })

      return {
        success: true,
        message: 'Идея отмечена'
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
  // IMAGE HANDLING
  // ===========================

  getIdeaImageUrl(idea, size = 'medium') {
    if (!idea.image) return null
    
    const sizes = {
      thumbnail: 150,
      small: 300,
      medium: 600,
      large: 1200
    }
    
    const width = sizes[size] || sizes.medium
    
    // If using image CDN service
    if (idea.image.includes('cloudinary') || idea.image.includes('imgix')) {
      return `${idea.image}?w=${width}&q=80&auto=format`
    }
    
    return idea.image
  }

  async uploadIdeaImage(ideaId, imageFile) {
    try {
      const formData = new FormData()
      formData.append('image', imageFile)

      const response = await api.post(`/ideas/${ideaId}/image`, formData, {
        headers: {
          'Content-Type': 'multipart/form-data'
        }
      })

      // Update cache
      this.removeFromCache(`idea_${ideaId}`)

      return {
        success: true,
        imageUrl: response.data.imageUrl,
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

  async deleteIdeaImage(ideaId) {
    try {
      await api.delete(`/ideas/${ideaId}/image`)

      // Update cache
      this.removeFromCache(`idea_${ideaId}`)

      return {
        success: true,
        message: 'Изображение удалено'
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
  // PRINTING
  // ===========================

  printIdea(idea) {
    const printWindow = window.open('', '_blank')
    printWindow.document.write(`
      <!DOCTYPE html>
      <html>
      <head>
        <title>${idea.title} - Печать</title>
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
          @media print {
            button { display: none; }
          }
        </style>
      </head>
      <body>
        <button onclick="window.print()">Печать</button>
        
        <h1>${idea.title}</h1>
        
        <div class="section">
          <h2>Описание</h2>
          <p>${idea.description}</p>
        </div>
        
        <div class="section">
          <h2>Детали</h2>
          <div class="stat">
            <span>Категория:</span>
            <strong>${idea.category}</strong>
          </div>
          <div class="stat">
            <span>Статус:</span>
            <strong>${this.getIdeaStatusLabel(idea.status)}</strong>
          </div>
          <div class="stat">
            <span>Теги:</span>
            <strong>${idea.tags?.join(', ') || 'Нет тегов'}</strong>
          </div>
        </div>
        
        ${idea.problemStatement ? `
          <div class="section">
            <h2>Проблема</h2>
            <p>${idea.problemStatement}</p>
          </div>
        ` : ''}
        
        ${idea.solution ? `
          <div class="section">
            <h2>Решение</h2>
            <p>${idea.solution}</p>
          </div>
        ` : ''}
        
        ${idea.targetAudience ? `
          <div class="section">
            <h2>Целевая аудитория</h2>
            <p>${idea.targetAudience}</p>
          </div>
        ` : ''}
        
        <div class="section">
          <h2>Статистика</h2>
          <div class="stat">
            <span>Голоса:</span>
            <strong>${this.getNetVotes(idea)} (${idea.upvotes || 0} 👍 / ${idea.downvotes || 0} 👎)</strong>
          </div>
          <div class="stat">
            <span>Комментариев:</span>
            <strong>${idea.commentsCount || 0}</strong>
          </div>
          <div class="stat">
            <span>Просмотров:</span>
            <strong>${idea.views || 0}</strong>
          </div>
        </div>
        
        <p style="margin-top: 40px; color: #999; font-size: 12px;">
          Создано: ${this.formatIdeaDate(idea.createdAt)}<br>
          Распечатано: ${new Date().toLocaleString('ru-RU')}
        </p>
      </body>
      </html>
    `)
    
    printWindow.document.close()
  }

  // ===========================
  // KEYBOARD SHORTCUTS
  // ===========================

  registerIdeaKeyboardShortcuts(callbacks = {}) {
    const handleKeyDown = (event) => {
      const { ctrlKey, metaKey, shiftKey, key } = event
      const isMod = ctrlKey || metaKey
      
      // Ctrl/Cmd + N - New Idea
      if (isMod && key === 'n' && callbacks.onNew) {
        event.preventDefault()
        callbacks.onNew()
      }
      
      // Ctrl/Cmd + S - Save Idea
      if (isMod && key === 's' && callbacks.onSave) {
        event.preventDefault()
        callbacks.onSave()
      }
      
      // Ctrl/Cmd + E - Edit Idea
      if (isMod && key === 'e' && callbacks.onEdit) {
        event.preventDefault()
        callbacks.onEdit()
      }
      
      // Ctrl/Cmd + D - Delete Idea
      if (isMod && key === 'd' && callbacks.onDelete) {
        event.preventDefault()
        callbacks.onDelete()
      }
      
      // Ctrl/Cmd + B - Bookmark
      if (isMod && key === 'b' && callbacks.onBookmark) {
        event.preventDefault()
        callbacks.onBookmark()
      }
      
      // Ctrl/Cmd + U - Upvote
      if (isMod && key === 'u' && callbacks.onUpvote) {
        event.preventDefault()
        callbacks.onUpvote()
      }
      
      // Escape - Close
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

  handleIdeaDragStart(event, idea) {
    event.dataTransfer.effectAllowed = 'move'
    event.dataTransfer.setData('application/json', JSON.stringify({
      type: 'idea',
      id: idea._id || idea.id,
      idea
    }))
  }

  handleIdeaDragOver(event) {
    event.preventDefault()
    event.dataTransfer.dropEffect = 'move'
  }

  handleIdeaDrop(event, targetStatus) {
    event.preventDefault()
    
    try {
      const data = JSON.parse(event.dataTransfer.getData('application/json'))
      
      if (data.type === 'idea') {
        return {
          ideaId: data.id,
          idea: data.idea,
          targetStatus
        }
      }
    } catch (error) {
      console.error('Error handling drop:', error)
    }
    
    return null
  }

  // ===========================
  // DEBUGGING
  // ===========================

  debugIdea(idea) {
    console.group(`🔍 Idea Debug: ${idea.title}`)
    console.log('ID:', idea._id || idea.id)
    console.log('Status:', idea.status)
    console.log('Category:', idea.category)
    console.log('Tags:', idea.tags)
    console.log('Stats:', this.getIdeaStats(idea))
    console.log('Score:', this.calculateIdeaScore(idea))
    console.log('Completion:', this.validateIdeaCompletion(idea))
    console.log('Insights:', this.getIdeaInsights(idea))
    console.groupEnd()
  }

  validateIdeaIntegrity(idea) {
    const issues = []
    
    if (!idea.title) issues.push('Missing title')
    if (!idea.description) issues.push('Missing description')
    if (!idea.category) issues.push('Missing category')
    if (!idea.status) issues.push('Missing status')
    if (!idea.author) issues.push('Missing author')
    
    if (idea.upvotes < 0) issues.push('Invalid upvotes count')
    if (idea.downvotes < 0) issues.push('Invalid downvotes count')
    if (idea.commentsCount < 0) issues.push('Invalid comments count')
    if (idea.views < 0) issues.push('Invalid views count')
    
    return {
      isValid: issues.length === 0,
      issues
    }
  }

  // ===========================
  // TESTING UTILITIES
  // ===========================

  createMockIdea(overrides = {}) {
    return {
      _id: 'mock-' + Math.random().toString(36).substr(2, 9),
      title: 'Mock Idea',
      description: 'This is a mock idea for testing',
      category: 'Technology',
      status: 'published',
      tags: ['test', 'mock'],
      author: {
        _id: 'user-1',
        firstName: 'John',
        lastName: 'Doe'
      },
      collaborators: [],
      upvotes: 0,
      downvotes: 0,
      commentsCount: 0,
      views: 0,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
      ...overrides
    }
  }

  generateTestData(count = 10) {
    const ideas = []
    const categories = ['Technology', 'Business', 'Social', 'Education']
    const statuses = ['draft', 'published', 'in_progress', 'completed']
    
    for (let i = 0; i < count; i++) {
      ideas.push(this.createMockIdea({
        title: `Test Idea ${i + 1}`,
        category: categories[Math.floor(Math.random() * categories.length)],
        status: statuses[Math.floor(Math.random() * statuses.length)],
        upvotes: Math.floor(Math.random() * 100),
        downvotes: Math.floor(Math.random() * 20),
        commentsCount: Math.floor(Math.random() * 50),
        views: Math.floor(Math.random() * 1000)
      }))
    }
    
    return ideas
  }
}

// ===========================
// CREATE AND EXPORT INSTANCE
// ===========================

const ideaService = new IdeaService()

export default ideaService

export {
  ideaService as default,
  IdeaService
}

// ===========================
// ADDITIONAL UTILITY FUNCTIONS
// ===========================

// Format idea for display
export const formatIdeaForDisplay = (idea) => {
  return {
    ...idea,
    formattedDate: ideaService.formatIdeaDate(idea.createdAt),
    ageLabel: ideaService.getIdeaAgeLabel(idea.createdAt),
    statusLabel: ideaService.getIdeaStatusLabel(idea.status),
    statusColor: ideaService.getIdeaStatusColor(idea.status),
    netVotes: ideaService.getNetVotes(idea),
    votePercentage: ideaService.getVotePercentage(idea),
    score: ideaService.calculateIdeaScore(idea),
    stats: ideaService.getIdeaStats(idea)
  }
}

// Compare two ideas
export const compareIdeas = (idea1, idea2) => {
  return {
    voteDifference: ideaService.getNetVotes(idea1) - ideaService.getNetVotes(idea2),
    scoreDifference: ideaService.calculateIdeaScore(idea1) - ideaService.calculateIdeaScore(idea2),
    viewDifference: (idea1.views || 0) - (idea2.views || 0),
    commentDifference: (idea1.commentsCount || 0) - (idea2.commentsCount || 0),
    ageDifference: new Date(idea1.createdAt) - new Date(idea2.createdAt),
    sameCategory: idea1.category === idea2.category,
    commonTags: (idea1.tags || []).filter(tag => (idea2.tags || []).includes(tag))
  }
}

// Get idea quality score
export const getIdeaQuality = (idea) => {
  let quality = 0
  let maxQuality = 100
  
  // Completeness (40 points)
  const completion = ideaService.validateIdeaCompletion(idea)
  quality += completion.completionPercentage * 0.4
  
  // Community engagement (30 points)
  const netVotes = ideaService.getNetVotes(idea)
  const voteScore = Math.min(netVotes / 100, 1) * 30
  quality += voteScore
  
  // Discussion (20 points)
  const commentScore = Math.min((idea.commentsCount || 0) / 20, 1) * 20
  quality += commentScore
  
  // Visibility (10 points)
  const viewScore = Math.min((idea.views || 0) / 500, 1) * 10
  quality += viewScore
  
  return {
    score: Math.round(quality),
    maxScore: maxQuality,
    percentage: Math.round((quality / maxQuality) * 100),
    level: quality >= 80 ? 'excellent' : 
           quality >= 60 ? 'good' : 
           quality >= 40 ? 'fair' : 'poor'
  }
}

// ===========================
// IDEA CATEGORIES
// ===========================

export const IDEA_CATEGORIES = [
  { value: 'Technology', label: 'Технологии', icon: '💻' },
  { value: 'Business', label: 'Бизнес', icon: '💼' },
  { value: 'Social', label: 'Социальные', icon: '👥' },
  { value: 'Education', label: 'Образование', icon: '📚' },
  { value: 'Healthcare', label: 'Здравоохранение', icon: '🏥' },
  { value: 'Entertainment', label: 'Развлечения', icon: '🎮' },
  { value: 'Finance', label: 'Финансы', icon: '💰' },
  { value: 'Environment', label: 'Экология', icon: '🌱' },
  { value: 'Art', label: 'Искусство', icon: '🎨' },
  { value: 'Science', label: 'Наука', icon: '🔬' },
  { value: 'Sports', label: 'Спорт', icon: '⚽' },
  { value: 'Travel', label: 'Путешествия', icon: '✈️' },
  { value: 'Food', label: 'Еда', icon: '🍔' },
  { value: 'Fashion', label: 'Мода', icon: '👗' },
  { value: 'Music', label: 'Музыка', icon: '🎵' },
  { value: 'Other', label: 'Другое', icon: '📌' }
]

// ===========================
// IDEA STATUS OPTIONS
// ===========================

export const IDEA_STATUSES = [
  { 
    value: 'draft', 
    label: 'Черновик', 
    color: 'gray',
    description: 'Идея в разработке'
  },
  { 
    value: 'published', 
    label: 'Опубликована', 
    color: 'blue',
    description: 'Идея доступна сообществу'
  },
  { 
    value: 'in_progress', 
    label: 'В разработке', 
    color: 'yellow',
    description: 'Идея в процессе реализации'
  },
  { 
    value: 'completed', 
    label: 'Реализована', 
    color: 'green',
    description: 'Идея успешно реализована'
  },
  { 
    value: 'rejected', 
    label: 'Отклонена', 
    color: 'red',
    description: 'Идея была отклонена'
  },
  { 
    value: 'archived', 
    label: 'Архивирована', 
    color: 'gray',
    description: 'Идея перемещена в архив'
  }
]

// ===========================
// REPORT REASONS
// ===========================

export const REPORT_REASONS = [
  { value: 'spam', label: 'Спам' },
  { value: 'inappropriate', label: 'Неприемлемый контент' },
  { value: 'duplicate', label: 'Дубликат' },
  { value: 'misleading', label: 'Вводящая в заблуждение информация' },
  { value: 'copyright', label: 'Нарушение авторских прав' },
  { value: 'harassment', label: 'Оскорбления/Травля' },
  { value: 'off_topic', label: 'Не соответствует теме' },
  { value: 'other', label: 'Другое' }
]

// ===========================
// SORT OPTIONS
// ===========================

export const IDEA_SORT_OPTIONS = [
  { value: 'popularity', label: 'По популярности', icon: '🔥' },
  { value: 'date', label: 'По дате', icon: '📅' },
  { value: 'votes', label: 'По голосам', icon: '👍' },
  { value: 'comments', label: 'По комментариям', icon: '💬' },
  { value: 'views', label: 'По просмотрам', icon: '👁️' },
  { value: 'title', label: 'По названию', icon: '🔤' }
]

// ===========================
// FILTER PRESETS
// ===========================

export const IDEA_FILTER_PRESETS = {
  trending: {
    name: 'Популярные',
    filters: {
      sortBy: 'popularity',
      dateFrom: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000).toISOString()
    }
  },
  recent: {
    name: 'Последние',
    filters: {
      sortBy: 'date',
      sortOrder: 'desc'
    }
  },
  hot: {
    name: 'Горячие',
    filters: {
      sortBy: 'comments',
      dateFrom: new Date(Date.now() - 24 * 60 * 60 * 1000).toISOString()
    }
  },
  top: {
    name: 'Топ',
    filters: {
      sortBy: 'votes',
      votesMin: 10
    }
  },
  inProgress: {
    name: 'В разработке',
    filters: {
      status: ['in_progress']
    }
  },
  completed: {
    name: 'Реализованные',
    filters: {
      status: ['completed']
    }
  }
}

// ===========================
// KEYBOARD SHORTCUTS CONFIG
// ===========================

export const IDEA_KEYBOARD_SHORTCUTS = {
  global: {
    'Ctrl+N': 'Новая идея',
    'Ctrl+F': 'Поиск идей',
    'Ctrl+K': 'Открыть команды',
    'Escape': 'Закрыть модальное окно'
  },
  ideaView: {
    'Ctrl+E': 'Редактировать идею',
    'Ctrl+D': 'Удалить идею',
    'Ctrl+B': 'Добавить в закладки',
    'Ctrl+U': 'Проголосовать за',
    'Ctrl+Shift+U': 'Проголосовать против',
    'Ctrl+S': 'Поделиться',
    'Ctrl+P': 'Печать'
  }
}

// ===========================
// VALIDATION RULES
// ===========================

export const IDEA_VALIDATION_RULES = {
  title: {
    minLength: 5,
    maxLength: 200,
    required: true
  },
  description: {
    minLength: 20,
    maxLength: 5000,
    required: true
  },
  category: {
    required: true
  },
  tags: {
    minCount: 1,
    maxCount: 10,
    maxLength: 30
  },
  problemStatement: {
    maxLength: 1000
  },
  solution: {
    maxLength: 2000
  },
  targetAudience: {
    maxLength: 500
  },
  marketSize: {
    maxLength: 500
  },
  competitors: {
    maxLength: 1000
  },
  businessModel: {
    maxLength: 1000
  }
}

// ===========================
// UI CONSTANTS
// ===========================

export const IDEA_UI_CONFIG = {
  pagination: {
    defaultPageSize: 20,
    pageSizeOptions: [10, 20, 50, 100]
  },
  grid: {
    columns: {
      mobile: 1,
      tablet: 2,
      desktop: 3,
      wide: 4
    }
  },
  thumbnails: {
    defaultSize: 'medium',
    sizes: {
      small: { width: 150, height: 150 },
      medium: { width: 300, height: 300 },
      large: { width: 600, height: 600 }
    }
  },
  maxSimilarIdeas: 5,
  maxRecommendedIdeas: 10,
  maxRelatedTags: 10
}

// ===========================
// ANALYTICS EVENTS
// ===========================

export const IDEA_ANALYTICS_EVENTS = {
  VIEW: 'idea_viewed',
  CREATE: 'idea_created',
  UPDATE: 'idea_updated',
  DELETE: 'idea_deleted',
  UPVOTE: 'idea_upvoted',
  DOWNVOTE: 'idea_downvoted',
  COMMENT: 'idea_commented',
  BOOKMARK: 'idea_bookmarked',
  SHARE: 'idea_shared',
  CONVERT: 'idea_converted_to_project',
  SEARCH: 'idea_searched',
  FILTER: 'idea_filtered'
}

// Track analytics event
export const trackIdeaEvent = (eventName, data = {}) => {
  if (window.analytics) {
    window.analytics.track(eventName, {
      timestamp: new Date().toISOString(),
      ...data
    })
  }
  
  // Also log in development
  if (import.meta.env.DEV) {
    console.log('📊 Analytics:', eventName, data)
  }
}

// ===========================
// PERFORMANCE UTILITIES
// ===========================

// Debounce function for search
export const debounceIdeaSearch = (func, wait = 300) => {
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

// Throttle function for scroll events
export const throttleIdeaScroll = (func, limit = 100) => {
  let inThrottle
  return function executedFunction(...args) {
    if (!inThrottle) {
      func(...args)
      inThrottle = true
      setTimeout(() => inThrottle = false, limit)
    }
  }
}

// Lazy load ideas
export const lazyLoadIdeas = (ideas, batchSize = 20) => {
  let currentIndex = 0
  
  return {
    hasMore: () => currentIndex < ideas.length,
    loadMore: () => {
      const batch = ideas.slice(currentIndex, currentIndex + batchSize)
      currentIndex += batchSize
      return batch
    },
    reset: () => {
      currentIndex = 0
    }
  }
}

// ===========================
// COLOR UTILITIES
// ===========================

export const getStatusColor = (status) => {
  const colors = {
    draft: '#6B7280',
    published: '#3B82F6',
    in_progress: '#F59E0B',
    completed: '#10B981',
    rejected: '#EF4444',
    archived: '#9CA3AF'
  }
  return colors[status] || colors.draft
}

export const getCategoryColor = (category) => {
  const colors = {
    Technology: '#3B82F6',
    Business: '#10B981',
    Social: '#8B5CF6',
    Education: '#F59E0B',
    Healthcare: '#EF4444',
    Entertainment: '#EC4899',
    Finance: '#14B8A6',
    Environment: '#84CC16',
    Art: '#F97316',
    Science: '#6366F1',
    Sports: '#06B6D4',
    Travel: '#0EA5E9',
    Food: '#F59E0B',
    Fashion: '#A855F7',
    Music: '#D946EF',
    Other: '#6B7280'
  }
  return colors[category] || colors.Other
}

export const getVoteColor = (votePercentage) => {
  if (votePercentage >= 80) return '#10B981' // green
  if (votePercentage >= 60) return '#3B82F6' // blue
  if (votePercentage >= 40) return '#F59E0B' // yellow
  return '#EF4444' // red
}

// ===========================
// TEXT UTILITIES
// ===========================

export const truncateIdeaText = (text, maxLength = 100) => {
  if (!text || text.length <= maxLength) return text
  return text.substring(0, maxLength).trim() + '...'
}

export const extractIdeaExcerpt = (description, maxLength = 200) => {
  if (!description) return ''
  
  // Remove HTML tags
  const plainText = description.replace(/<[^>]*>/g, '')
  
  // Find natural break point
  if (plainText.length <= maxLength) return plainText
  
  const excerpt = plainText.substring(0, maxLength)
  const lastSpace = excerpt.lastIndexOf(' ')
  
  return excerpt.substring(0, lastSpace) + '...'
}

export const highlightIdeaText = (text, searchTerm) => {
  if (!searchTerm || !text) return text
  
  const regex = new RegExp(`(${searchTerm})`, 'gi')
  return text.replace(regex, '<mark>$1</mark>')
}

export const countIdeaWords = (text) => {
  if (!text) return 0
  return text.trim().split(/\s+/).length
}

export const estimateReadingTime = (text) => {
  const words = countIdeaWords(text)
  const wordsPerMinute = 200
  const minutes = Math.ceil(words / wordsPerMinute)
  return minutes
}

// ===========================
// URL UTILITIES
// ===========================

export const buildIdeaUrl = (ideaId, slug) => {
  return `/ideas/${ideaId}/${slug}`
}

export const getIdeaShareUrl = (idea) => {
  const url = ideaService.generateIdeaUrl(idea, true)
  return {
    twitter: `https://twitter.com/intent/tweet?text=${encodeURIComponent(idea.title)}&url=${encodeURIComponent(url)}`,
    facebook: `https://www.facebook.com/sharer/sharer.php?u=${encodeURIComponent(url)}`,
    linkedin: `https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`,
    telegram: `https://t.me/share/url?url=${encodeURIComponent(url)}&text=${encodeURIComponent(idea.title)}`,
    whatsapp: `https://wa.me/?text=${encodeURIComponent(idea.title + ' ' + url)}`,
    vk: `https://vk.com/share.php?url=${encodeURIComponent(url)}&title=${encodeURIComponent(idea.title)}`,
    email: `mailto:?subject=${encodeURIComponent(idea.title)}&body=${encodeURIComponent(url)}`
  }
}

// ===========================
// DATE UTILITIES
// ===========================

export const formatIdeaDateRelative = (date) => {
  const now = new Date()
  const ideaDate = new Date(date)
  const diffMs = now - ideaDate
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

export const formatIdeaDateFull = (date) => {
  return new Date(date).toLocaleDateString('ru-RU', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit'
  })
}

export const isIdeaNew = (createdAt, days = 7) => {
  const created = new Date(createdAt)
  const now = new Date()
  const diffDays = (now - created) / (1000 * 60 * 60 * 24)
  return diffDays <= days
}

export const isIdeaUpdatedRecently = (updatedAt, hours = 24) => {
  const updated = new Date(updatedAt)
  const now = new Date()
  const diffHours = (now - updated) / (1000 * 60 * 60)
  return diffHours <= hours
}

// ===========================
// NOTIFICATION HELPERS
// ===========================

export const showIdeaNotification = (type, message, duration = 3000) => {
  // Create notification element
  const notification = document.createElement('div')
  notification.className = `idea-notification idea-notification-${type}`
  notification.textContent = message
  
  // Add styles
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
  
  // Remove after duration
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

export const saveToLocalStorage = (key, data) => {
  try {
    localStorage.setItem(key, JSON.stringify(data))
    return true
  } catch (error) {
    console.error('Error saving to localStorage:', error)
    return false
  }
}

export const loadFromLocalStorage = (key, defaultValue = null) => {
  try {
    const item = localStorage.getItem(key)
    return item ? JSON.parse(item) : defaultValue
  } catch (error) {
    console.error('Error loading from localStorage:', error)
    return defaultValue
  }
}

export const removeFromLocalStorage = (key) => {
  try {
    localStorage.removeItem(key)
    return true
  } catch (error) {
    console.error('Error removing from localStorage:', error)
    return false
  }
}

// ===========================
// BROWSER COMPATIBILITY
// ===========================

export const checkBrowserFeatures = () => {
  return {
    clipboard: !!navigator.clipboard,
    share: !!navigator.share,
    notifications: 'Notification' in window,
    serviceWorker: 'serviceWorker' in navigator,
    indexedDB: 'indexedDB' in window,
    localStorage: typeof Storage !== 'undefined'
  }
}

// ===========================
// FINAL EXPORTS
// ===========================

export {
  ideaService,
  IdeaService,
  formatIdeaForDisplay,
  compareIdeas,
  getIdeaQuality,
  trackIdeaEvent,
    debounceIdeaSearch,
  throttleIdeaScroll,
  lazyLoadIdeas,
  getStatusColor,
  getCategoryColor,
  getVoteColor,
  truncateIdeaText,
  extractIdeaExcerpt,
  highlightIdeaText,
  countIdeaWords,
  estimateReadingTime,
  buildIdeaUrl,
  getIdeaShareUrl,
  formatIdeaDateRelative,
  formatIdeaDateFull,
  isIdeaNew,
  isIdeaUpdatedRecently,
  showIdeaNotification,
  saveToLocalStorage,
  loadFromLocalStorage,
  removeFromLocalStorage,
  checkBrowserFeatures
}

// ===========================
// REAL-TIME UPDATES MANAGER
// ===========================

class IdeaRealtimeManager {
  constructor() {
    this.subscribers = new Map()
    this.socket = null
    this.reconnectAttempts = 0
    this.maxReconnectAttempts = 5
  }

  connect(url) {
    if (this.socket) return
    
    try {
      this.socket = new WebSocket(url)
      
      this.socket.onopen = () => {
        console.log('✅ Idea realtime connection established')
        this.reconnectAttempts = 0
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
        this.attemptReconnect(url)
      }
    } catch (error) {
      console.error('Error connecting to realtime service:', error)
    }
  }

  attemptReconnect(url) {
    if (this.reconnectAttempts < this.maxReconnectAttempts) {
      this.reconnectAttempts++
      const delay = Math.min(1000 * Math.pow(2, this.reconnectAttempts), 30000)
      
      console.log(`Attempting reconnect in ${delay}ms (attempt ${this.reconnectAttempts}/${this.maxReconnectAttempts})`)
      
      setTimeout(() => this.connect(url), delay)
    } else {
      console.error('Max reconnection attempts reached')
    }
  }

  disconnect() {
    if (this.socket) {
      this.socket.close()
      this.socket = null
    }
  }

  subscribe(ideaId, callback) {
    if (!this.subscribers.has(ideaId)) {
      this.subscribers.set(ideaId, new Set())
    }
    this.subscribers.get(ideaId).add(callback)
    
    // Send subscription message to server
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: 'subscribe',
        ideaId
      }))
    }
    
    // Return unsubscribe function
    return () => this.unsubscribe(ideaId, callback)
  }

  unsubscribe(ideaId, callback) {
    const callbacks = this.subscribers.get(ideaId)
    if (callbacks) {
      callbacks.delete(callback)
      if (callbacks.size === 0) {
        this.subscribers.delete(ideaId)
        
        // Send unsubscribe message to server
        if (this.socket && this.socket.readyState === WebSocket.OPEN) {
          this.socket.send(JSON.stringify({
            type: 'unsubscribe',
            ideaId
          }))
        }
      }
    }
  }

  handleMessage(message) {
    const { type, ideaId, data } = message
    
    const callbacks = this.subscribers.get(ideaId)
    if (!callbacks) return
    
    callbacks.forEach(callback => {
      try {
        callback({ type, data })
      } catch (error) {
        console.error('Error in realtime callback:', error)
      }
    })
  }

  emit(ideaId, type, data) {
    if (this.socket && this.socket.readyState === WebSocket.OPEN) {
      this.socket.send(JSON.stringify({
        type: 'emit',
        ideaId,
        eventType: type,
        data
      }))
    }
  }

  isConnected() {
    return this.socket && this.socket.readyState === WebSocket.OPEN
  }
}

export const realtimeManager = new IdeaRealtimeManager()

// ===========================
// HISTORY MANAGER (UNDO/REDO)
// ===========================

class IdeaHistoryManager {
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

  getCurrentState() {
    if (this.currentIndex >= 0) {
      return this.history[this.currentIndex]
    }
    return null
  }
}

export const historyManager = new IdeaHistoryManager()

// ===========================
// COLLABORATION MANAGER
// ===========================

class IdeaCollaborationManager {
  constructor() {
    this.activeCollaborators = new Map()
    this.cursors = new Map()
    this.selections = new Map()
  }

  addCollaborator(userId, userData) {
    this.activeCollaborators.set(userId, {
      ...userData,
      joinedAt: Date.now()
    })
  }

  removeCollaborator(userId) {
    this.activeCollaborators.delete(userId)
    this.cursors.delete(userId)
    this.selections.delete(userId)
  }

  updateCursor(userId, position) {
    this.cursors.set(userId, {
      position,
      timestamp: Date.now()
    })
  }

  updateSelection(userId, selection) {
    this.selections.set(userId, {
      selection,
      timestamp: Date.now()
    })
  }

  getActiveCollaborators() {
    return Array.from(this.activeCollaborators.values())
  }

  getCursor(userId) {
    return this.cursors.get(userId)
  }

  getSelection(userId) {
    return this.selections.get(userId)
  }

  getAllCursors() {
    return Array.from(this.cursors.entries()).map(([userId, data]) => ({
      userId,
      ...data
    }))
  }

  getAllSelections() {
    return Array.from(this.selections.entries()).map(([userId, data]) => ({
      userId,
      ...data
    }))
  }

  clear() {
    this.activeCollaborators.clear()
    this.cursors.clear()
    this.selections.clear()
  }
}

export const collaborationManager = new IdeaCollaborationManager()

// ===========================
// CONFLICT RESOLUTION
// ===========================

export const resolveIdeaConflict = (localIdea, remoteIdea) => {
  // Compare timestamps
  const localTime = new Date(localIdea.updatedAt).getTime()
  const remoteTime = new Date(remoteIdea.updatedAt).getTime()
  
  if (remoteTime > localTime) {
    // Remote is newer, use it
    return {
      resolved: remoteIdea,
      strategy: 'remote',
      conflicts: []
    }
  } else if (localTime > remoteTime) {
    // Local is newer, use it
    return {
      resolved: localIdea,
      strategy: 'local',
      conflicts: []
    }
  } else {
    // Same timestamp, need to merge
    const conflicts = []
    const merged = { ...remoteIdea }
    
    // Check each field for conflicts
    Object.keys(localIdea).forEach(key => {
      if (key === 'updatedAt' || key === '_id' || key === 'id') return
      
      if (JSON.stringify(localIdea[key]) !== JSON.stringify(remoteIdea[key])) {
        conflicts.push({
          field: key,
          local: localIdea[key],
          remote: remoteIdea[key]
        })
        
        // For simple fields, prefer the non-empty value
        if (!remoteIdea[key] && localIdea[key]) {
          merged[key] = localIdea[key]
        }
      }
    })
    
    return {
      resolved: merged,
      strategy: 'merge',
      conflicts
    }
  }
}

// ===========================
// IDEA MATCHER (ML-based similarity)
// ===========================

export const calculateIdeaSimilarity = (idea1, idea2) => {
  let similarity = 0
  let maxScore = 100
  
  // Title similarity (30 points)
  const titleSim = calculateTextSimilarity(idea1.title, idea2.title)
  similarity += titleSim * 30
  
  // Description similarity (25 points)
  const descSim = calculateTextSimilarity(idea1.description, idea2.description)
  similarity += descSim * 25
  
  // Category match (15 points)
  if (idea1.category === idea2.category) {
    similarity += 15
  }
  
  // Tag overlap (20 points)
  const tags1 = idea1.tags || []
  const tags2 = idea2.tags || []
  const commonTags = tags1.filter(tag => tags2.includes(tag))
  const tagScore = commonTags.length / Math.max(tags1.length, tags2.length, 1)
  similarity += tagScore * 20
  
  // Vote similarity (10 points)
  const ratio1 = ideaService.getVotePercentage(idea1)
  const ratio2 = ideaService.getVotePercentage(idea2)
  const ratioDiff = Math.abs(ratio1 - ratio2)
  const ratioScore = Math.max(0, 1 - ratioDiff / 100)
  similarity += ratioScore * 10
  
  return {
    score: Math.round(similarity),
    percentage: Math.round((similarity / maxScore) * 100),
    level: similarity >= 70 ? 'high' : 
           similarity >= 40 ? 'medium' : 'low'
  }
}

function calculateTextSimilarity(text1, text2) {
  if (!text1 || !text2) return 0
  
  const words1 = text1.toLowerCase().split(/\s+/)
  const words2 = text2.toLowerCase().split(/\s+/)
  
  const set1 = new Set(words1)
  const set2 = new Set(words2)
  
  const intersection = new Set([...set1].filter(x => set2.has(x)))
  const union = new Set([...set1, ...set2])
  
  return intersection.size / union.size
}

// ===========================
// IDEA RECOMMENDATION ENGINE
// ===========================

export class IdeaRecommendationEngine {
  constructor() {
    this.userPreferences = new Map()
    this.interactionHistory = []
  }

  trackUserInteraction(userId, ideaId, interactionType, metadata = {}) {
    const interaction = {
      userId,
      ideaId,
      type: interactionType,
      timestamp: Date.now(),
      metadata
    }
    
    this.interactionHistory.push(interaction)
    
    // Keep only last 1000 interactions
    if (this.interactionHistory.length > 1000) {
      this.interactionHistory.shift()
    }
    
    // Update user preferences
    this.updateUserPreferences(userId, interaction)
  }

  updateUserPreferences(userId, interaction) {
    if (!this.userPreferences.has(userId)) {
      this.userPreferences.set(userId, {
        categories: {},
        tags: {},
        interactionCounts: {
          views: 0,
          votes: 0,
          comments: 0,
          bookmarks: 0
        }
      })
    }
    
    const prefs = this.userPreferences.get(userId)
    
    // Update interaction counts
    if (interaction.type in prefs.interactionCounts) {
      prefs.interactionCounts[interaction.type]++
    }
    
    // Update category preferences
    if (interaction.metadata.category) {
      prefs.categories[interaction.metadata.category] = 
        (prefs.categories[interaction.metadata.category] || 0) + 1
    }
    
    // Update tag preferences
    if (interaction.metadata.tags) {
      interaction.metadata.tags.forEach(tag => {
        prefs.tags[tag] = (prefs.tags[tag] || 0) + 1
      })
    }
  }

  getRecommendations(userId, allIdeas, limit = 10) {
    const prefs = this.userPreferences.get(userId)
    
    if (!prefs) {
      // No preferences, return trending ideas
      return ideaService.sortIdeasByPopularity(allIdeas).slice(0, limit)
    }
    
    // Score each idea based on user preferences
    const scoredIdeas = allIdeas.map(idea => {
      let score = 0
      
      // Category preference
      const categoryWeight = prefs.categories[idea.category] || 0
      score += categoryWeight * 10
      
      // Tag preferences
      const ideaTags = idea.tags || []
      ideaTags.forEach(tag => {
        const tagWeight = prefs.tags[tag] || 0
        score += tagWeight * 5
      })
      
      // Add popularity boost
      score += ideaService.calculateIdeaScore(idea) * 0.1
      
      return { idea, score }
    })
    
    // Sort by score and return top recommendations
    return scoredIdeas
      .sort((a, b) => b.score - a.score)
      .slice(0, limit)
      .map(item => item.idea)
  }

  getUserPreferences(userId) {
    return this.userPreferences.get(userId) || null
  }

  clearUserHistory(userId) {
    this.userPreferences.delete(userId)
    this.interactionHistory = this.interactionHistory.filter(
      i => i.userId !== userId
    )
  }

  exportUserData(userId) {
    return {
      preferences: this.userPreferences.get(userId),
      interactions: this.interactionHistory.filter(i => i.userId === userId)
    }
  }
}

export const recommendationEngine = new IdeaRecommendationEngine()

// ===========================
// IDEA WORKFLOW MANAGER
// ===========================

export class IdeaWorkflowManager {
  constructor() {
    this.workflows = new Map()
  }

  defineWorkflow(name, stages) {
    this.workflows.set(name, {
      name,
      stages,
      createdAt: Date.now()
    })
  }

  getWorkflow(name) {
    return this.workflows.get(name)
  }

  canTransition(idea, fromStatus, toStatus, workflow = 'default') {
    const wf = this.getWorkflow(workflow)
    if (!wf) return true // No workflow defined, allow all transitions
    
    const currentStageIndex = wf.stages.findIndex(s => s.status === fromStatus)
    const nextStageIndex = wf.stages.findIndex(s => s.status === toStatus)
    
    if (currentStageIndex === -1 || nextStageIndex === -1) return false
    
    const currentStage = wf.stages[currentStageIndex]
    
    // Check if transition is allowed
    return currentStage.allowedTransitions?.includes(toStatus) ?? true
  }

  getNextStages(currentStatus, workflow = 'default') {
    const wf = this.getWorkflow(workflow)
    if (!wf) return []
    
    const currentStage = wf.stages.find(s => s.status === currentStatus)
    if (!currentStage) return []
    
    return currentStage.allowedTransitions?.map(status => 
      wf.stages.find(s => s.status === status)
    ).filter(Boolean) || []
  }

  validateStageRequirements(idea, targetStatus, workflow = 'default') {
    const wf = this.getWorkflow(workflow)
    if (!wf) return { valid: true, missingRequirements: [] }
    
    const stage = wf.stages.find(s => s.status === targetStatus)
    if (!stage || !stage.requirements) {
      return { valid: true, missingRequirements: [] }
    }
    
    const missing = []
    
    stage.requirements.forEach(req => {
      switch (req.type) {
        case 'field':
          if (!idea[req.field]) {
            missing.push(`Поле "${req.field}" обязательно`)
          }
          break
        case 'minVotes':
          if ((idea.upvotes || 0) < req.value) {
            missing.push(`Минимум ${req.value} голосов`)
          }
          break
        case 'minComments':
          if ((idea.commentsCount || 0) < req.value) {
            missing.push(`Минимум ${req.value} комментариев`)
          }
          break
        case 'approval':
          if (!idea.approvedBy || !req.approvers.includes(idea.approvedBy)) {
            missing.push('Требуется одобрение')
          }
          break
      }
    })
    
    return {
      valid: missing.length === 0,
      missingRequirements: missing
    }
  }
}

export const workflowManager = new IdeaWorkflowManager()

// Define default workflow
workflowManager.defineWorkflow('default', [
  {
    status: 'draft',
    label: 'Черновик',
    allowedTransitions: ['published'],
    requirements: []
  },
  {
    status: 'published',
    label: 'Опубликована',
    allowedTransitions: ['in_progress', 'rejected', 'archived'],
    requirements: [
      { type: 'field', field: 'title' },
      { type: 'field', field: 'description' },
      { type: 'field', field: 'category' }
    ]
  },
  {
    status: 'in_progress',
    label: 'В разработке',
    allowedTransitions: ['completed', 'rejected'],
    requirements: [
      { type: 'minVotes', value: 10 }
    ]
  },
  {
    status: 'completed',
    label: 'Реализована',
    allowedTransitions: ['archived'],
    requirements: []
  },
  {
    status: 'rejected',
    label: 'Отклонена',
    allowedTransitions: ['archived'],
    requirements: []
  },
  {
    status: 'archived',
    label: 'Архивирована',
    allowedTransitions: [],
    requirements: []
  }
])

// ===========================
// IDEA METRICS TRACKER
// ===========================

export class IdeaMetricsTracker {
  constructor() {
    this.metrics = new Map()
  }

  track(ideaId, metric, value = 1) {
    if (!this.metrics.has(ideaId)) {
      this.metrics.set(ideaId, {})
    }
    
    const ideaMetrics = this.metrics.get(ideaId)
    ideaMetrics[metric] = (ideaMetrics[metric] || 0) + value
    ideaMetrics.lastUpdated = Date.now()
  }

  getMetrics(ideaId) {
    return this.metrics.get(ideaId) || {}
  }

  getAllMetrics() {
    const result = {}
    this.metrics.forEach((metrics, ideaId) => {
      result[ideaId] = metrics
    })
    return result
  }

  calculateEngagementRate(ideaId) {
    const metrics = this.getMetrics(ideaId)
    const views = metrics.views || 0
    const interactions = (metrics.votes || 0) + (metrics.comments || 0) + (metrics.bookmarks || 0)
    
    if (views === 0) return 0
    return Math.round((interactions / views) * 100)
  }

  getTopPerformingIdeas(metric = 'views', limit = 10) {
    return Array.from(this.metrics.entries())
      .sort((a, b) => (b[1][metric] || 0) - (a[1][metric] || 0))
      .slice(0, limit)
      .map(([ideaId, metrics]) => ({ ideaId, ...metrics }))
  }

  reset(ideaId) {
    if (ideaId) {
      this.metrics.delete(ideaId)
    } else {
      this.metrics.clear()
    }
  }
}

export const metricsTracker = new IdeaMetricsTracker()

// ===========================
// FINAL DEFAULT EXPORT
// ===========================

export default ideaService