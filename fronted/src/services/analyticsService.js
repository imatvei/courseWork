import api, { handleAPIError } from './api'

// ===========================
// ANALYTICS SERVICE CLASS
// ===========================

class AnalyticsService {
  constructor() {
    this.cache = new Map()
    this.cacheTimeout = 5 * 60 * 1000 // 5 minutes
    this.eventQueue = []
    this.isProcessingQueue = false
    this.sessionId = this.generateSessionId()
    this.sessionStartTime = Date.now()
    this.pageViews = []
    this.userActions = []
  }

  // ===========================
  // SESSION MANAGEMENT
  // ===========================

  generateSessionId() {
    return `session_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`
  }

  getSessionId() {
    return this.sessionId
  }

  getSessionDuration() {
    return Date.now() - this.sessionStartTime
  }

  refreshSession() {
    this.sessionId = this.generateSessionId()
    this.sessionStartTime = Date.now()
    this.pageViews = []
    this.userActions = []
  }

  // ===========================
  // EVENT TRACKING
  // ===========================

  trackEvent(eventName, eventData = {}, options = {}) {
    const event = {
      eventName,
      eventData,
      timestamp: Date.now(),
      sessionId: this.sessionId,
      sessionDuration: this.getSessionDuration(),
      url: window.location.href,
      referrer: document.referrer,
      userAgent: navigator.userAgent,
      screenResolution: `${window.screen.width}x${window.screen.height}`,
      viewportSize: `${window.innerWidth}x${window.innerHeight}`,
      ...options
    }

    // Add to queue
    this.eventQueue.push(event)

    // Store locally for backup
    this.storeEventLocally(event)

    // Log in development
    if (import.meta.env.DEV) {
      console.log('📊 Analytics Event:', event)
    }

    // Process queue if not already processing
    if (!this.isProcessingQueue && this.eventQueue.length >= 5) {
      this.processEventQueue()
    }

    return event
  }

  async processEventQueue() {
    if (this.isProcessingQueue || this.eventQueue.length === 0) {
      return
    }

    this.isProcessingQueue = true

    try {
      const events = [...this.eventQueue]
      this.eventQueue = []

      await api.post('/analytics/events/batch', { events })

      // Clear successfully sent events from local storage
      this.clearLocalEvents(events.length)
    } catch (error) {
      console.error('Error processing analytics queue:', error)
      // Re-add events to queue on failure
      this.eventQueue = [...this.eventQueue, ...events]
    } finally {
      this.isProcessingQueue = false
    }
  }

  storeEventLocally(event) {
    try {
      const storedEvents = JSON.parse(localStorage.getItem('analyticsEvents') || '[]')
      storedEvents.push(event)
      
      // Keep only last 100 events
      if (storedEvents.length > 100) {
        storedEvents.shift()
      }
      
      localStorage.setItem('analyticsEvents', JSON.stringify(storedEvents))
    } catch (error) {
      console.error('Error storing event locally:', error)
    }
  }

  clearLocalEvents(count) {
    try {
      const storedEvents = JSON.parse(localStorage.getItem('analyticsEvents') || '[]')
      const remaining = storedEvents.slice(count)
      localStorage.setItem('analyticsEvents', JSON.stringify(remaining))
    } catch (error) {
      console.error('Error clearing local events:', error)
    }
  }

  // ===========================
  // PAGE TRACKING
  // ===========================

  trackPageView(pageName, pageData = {}) {
    const pageView = {
      pageName,
      pageData,
      url: window.location.href,
      title: document.title,
      referrer: document.referrer,
      timestamp: Date.now(),
      sessionId: this.sessionId
    }

    this.pageViews.push(pageView)

    this.trackEvent('page_view', {
      pageName,
      ...pageData
    })

    return pageView
  }

  trackPageExit(pageName, timeSpent) {
    this.trackEvent('page_exit', {
      pageName,
      timeSpent,
      url: window.location.href
    })
  }

  getPageViews() {
    return this.pageViews
  }

  getCurrentPage() {
    return this.pageViews[this.pageViews.length - 1] || null
  }

  // ===========================
  // USER ACTIONS
  // ===========================

  trackClick(elementId, elementType, additionalData = {}) {
    this.trackEvent('click', {
      elementId,
      elementType,
      ...additionalData
    })
  }

  trackSearch(query, resultsCount, filters = {}) {
    this.trackEvent('search', {
      query,
      resultsCount,
      filters,
      timestamp: Date.now()
    })
  }

  trackFormSubmit(formName, formData = {}, success = true) {
    this.trackEvent('form_submit', {
      formName,
      success,
      fieldCount: Object.keys(formData).length
    })
  }

  trackError(errorType, errorMessage, errorStack = null) {
    this.trackEvent('error', {
      errorType,
      errorMessage,
      errorStack,
      url: window.location.href,
      timestamp: Date.now()
    }, { priority: 'high' })
  }

  trackDownload(fileName, fileType, fileSize) {
    this.trackEvent('download', {
      fileName,
      fileType,
      fileSize
    })
  }

  trackShare(platform, itemType, itemId) {
    this.trackEvent('share', {
      platform,
      itemType,
      itemId
    })
  }

  trackScroll(scrollDepth, pageName) {
    this.trackEvent('scroll', {
      scrollDepth,
      pageName,
      maxScroll: Math.max(...this.pageViews
        .filter(pv => pv.pageName === pageName)
        .map(pv => pv.scrollDepth || 0), scrollDepth)
    })
  }

  trackVideoPlay(videoId, videoTitle, currentTime = 0) {
    this.trackEvent('video_play', {
      videoId,
      videoTitle,
      currentTime
    })
  }

  trackVideoPause(videoId, currentTime, duration) {
    this.trackEvent('video_pause', {
      videoId,
      currentTime,
      duration,
      percentageWatched: Math.round((currentTime / duration) * 100)
    })
  }

  trackVideoComplete(videoId, duration) {
    this.trackEvent('video_complete', {
      videoId,
      duration
    })
  }

  // ===========================
  // USER BEHAVIOR
  // ===========================

  trackUserEngagement(action, target, value = null) {
    this.trackEvent('user_engagement', {
      action,
      target,
      value,
      timestamp: Date.now()
    })
  }

  trackFeatureUsage(featureName, usageData = {}) {
    this.trackEvent('feature_usage', {
      featureName,
      ...usageData
    })
  }

  trackConversion(goalName, goalValue = null, goalData = {}) {
    this.trackEvent('conversion', {
      goalName,
      goalValue,
      ...goalData
    }, { priority: 'high' })
  }

  trackABTest(testName, variant, converted = false) {
    this.trackEvent('ab_test', {
      testName,
      variant,
      converted
    })
  }

  // ===========================
  // E-COMMERCE TRACKING
  // ===========================

  trackProductView(productId, productName, productData = {}) {
    this.trackEvent('product_view', {
      productId,
      productName,
      ...productData
    })
  }

  trackAddToCart(productId, productName, quantity, price) {
    this.trackEvent('add_to_cart', {
      productId,
      productName,
      quantity,
      price,
      value: quantity * price
    })
  }

  trackRemoveFromCart(productId, productName, quantity, price) {
    this.trackEvent('remove_from_cart', {
      productId,
      productName,
      quantity,
      price
    })
  }

  trackCheckoutStart(cartValue, itemCount) {
    this.trackEvent('checkout_start', {
      cartValue,
      itemCount
    })
  }

  trackPurchase(orderId, orderValue, items, paymentMethod) {
    this.trackEvent('purchase', {
      orderId,
      orderValue,
      itemCount: items.length,
      paymentMethod,
      items
    }, { priority: 'high' })
  }

  // ===========================
  // PERFORMANCE TRACKING
  // ===========================

  trackPerformance(metricName, value, unit = 'ms') {
    this.trackEvent('performance', {
      metricName,
      value,
      unit,
      timestamp: Date.now()
    })
  }

  trackPageLoadTime() {
    if (window.performance && window.performance.timing) {
      const timing = window.performance.timing
      const loadTime = timing.loadEventEnd - timing.navigationStart

      this.trackPerformance('page_load_time', loadTime)

      // Additional metrics
      this.trackPerformance('dns_time', timing.domainLookupEnd - timing.domainLookupStart)
      this.trackPerformance('tcp_time', timing.connectEnd - timing.connectStart)
      this.trackPerformance('server_response_time', timing.responseEnd - timing.requestStart)
      this.trackPerformance('dom_processing_time', timing.domComplete - timing.domLoading)
    }
  }

  trackAPICall(endpoint, method, duration, statusCode, error = null) {
    this.trackEvent('api_call', {
      endpoint,
      method,
      duration,
      statusCode,
      success: statusCode >= 200 && statusCode < 300,
      error
    })
  }

  // ===========================
  // GET ANALYTICS DATA
  // ===========================

  async getOverviewStats(period = '30d') {
    try {
      const cacheKey = `overview_stats_${period}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          stats: cached,
          cached: true
        }
      }

      const response = await api.get('/analytics/overview', {
        params: { period }
      })

      this.setCache(cacheKey, response.data.stats)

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

  async getUserAnalytics(userId, period = '30d') {
    try {
      const response = await api.get(`/analytics/users/${userId}`, {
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

  async getProjectAnalytics(projectId, period = '30d') {
    try {
      const response = await api.get(`/analytics/projects/${projectId}`, {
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

  async getIdeaAnalytics(ideaId, period = '30d') {
    try {
      const response = await api.get(`/analytics/ideas/${ideaId}`, {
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

  async getTeamAnalytics(teamId, period = '30d') {
    try {
      const response = await api.get(`/analytics/teams/${teamId}`, {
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

  async getEventAnalytics(eventName, period = '30d', filters = {}) {
    try {
      const response = await api.get('/analytics/events', {
        params: { 
          eventName, 
          period,
          ...filters
        }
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
  // REAL-TIME ANALYTICS
  // ===========================

  async getRealTimeStats() {
    try {
      const response = await api.get('/analytics/realtime')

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

  async getActiveUsers(timeWindow = '5m') {
    try {
      const response = await api.get('/analytics/active-users', {
        params: { timeWindow }
      })

      return {
        success: true,
        count: response.data.count,
        users: response.data.users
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
  // REPORTS
  // ===========================

  async generateReport(reportType, params = {}) {
    try {
      const response = await api.post('/analytics/reports', {
        reportType,
        ...params
      })

      return {
        success: true,
        report: response.data.report
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async downloadReport(reportId, format = 'pdf') {
    try {
      const response = await api.get(`/analytics/reports/${reportId}/download`, {
        params: { format },
        responseType: 'blob'
      })

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `report-${reportId}.${format}`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      return {
        success: true,
        message: 'Отчет загружен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async scheduleReport(reportConfig) {
    try {
      const response = await api.post('/analytics/reports/schedule', reportConfig)

      return {
        success: true,
        schedule: response.data.schedule,
        message: 'Отчет запланирован'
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
  // DASHBOARDS
  // ===========================

  async getDashboards() {
    try {
      const response = await api.get('/analytics/dashboards')

      return {
        success: true,
        dashboards: response.data.dashboards
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getDashboard(dashboardId) {
    try {
      const cacheKey = `dashboard_${dashboardId}`
      const cached = this.getFromCache(cacheKey)
      
      if (cached) {
        return {
          success: true,
          dashboard: cached,
          cached: true
        }
      }

      const response = await api.get(`/analytics/dashboards/${dashboardId}`)

      this.setCache(cacheKey, response.data.dashboard)

      return {
        success: true,
        dashboard: response.data.dashboard
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async createDashboard(dashboardData) {
    try {
      const response = await api.post('/analytics/dashboards', dashboardData)

      this.clearCache()

      return {
        success: true,
        dashboard: response.data.dashboard,
        message: 'Дашборд создан'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateDashboard(dashboardId, dashboardData) {
    try {
      const response = await api.patch(
        `/analytics/dashboards/${dashboardId}`,
        dashboardData
      )

      this.removeFromCache(`dashboard_${dashboardId}`)

      return {
        success: true,
        dashboard: response.data.dashboard,
        message: 'Дашборд обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteDashboard(dashboardId) {
    try {
      await api.delete(`/analytics/dashboards/${dashboardId}`)

      this.removeFromCache(`dashboard_${dashboardId}`)
      this.clearCache()

      return {
        success: true,
        message: 'Дашборд удален'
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
  // WIDGETS
  // ===========================

  async getWidgetData(widgetType, params = {}) {
    try {
      const response = await api.get(`/analytics/widgets/${widgetType}`, {
        params
      })

      return {
        success: true,
        data: response.data.data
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
  // METRICS
  // ===========================

  async getMetrics(metricNames, period = '30d', granularity = 'day') {
    try {
      const response = await api.post('/analytics/metrics', {
        metrics: metricNames,
        period,
        granularity
      })

      return {
        success: true,
        metrics: response.data.metrics
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getMetricHistory(metricName, period = '30d') {
    try {
      const response = await api.get(`/analytics/metrics/${metricName}/history`, {
        params: { period }
      })

      return {
        success: true,
        history: response.data.history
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
  // FUNNELS
  // ===========================

  async getFunnelAnalysis(funnelSteps, period = '30d') {
    try {
      const response = await api.post('/analytics/funnels', {
        steps: funnelSteps,
        period
      })

      return {
        success: true,
        funnel: response.data.funnel
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getConversionFunnel(funnelName, period = '30d') {
    try {
      const response = await api.get(`/analytics/funnels/${funnelName}`, {
        params: { period }
      })

      return {
        success: true,
        funnel: response.data.funnel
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
  // COHORT ANALYSIS
  // ===========================

  async getCohortAnalysis(cohortType, period = '30d') {
    try {
      const response = await api.get('/analytics/cohorts', {
        params: { cohortType, period }
      })

      return {
        success: true,
        cohorts: response.data.cohorts
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getRetentionAnalysis(period = '30d') {
    try {
      const response = await api.get('/analytics/retention', {
        params: { period }
      })

      return {
        success: true,
        retention: response.data.retention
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
  // SEGMENTATION
  // ===========================

  async getUserSegments() {
    try {
      const response = await api.get('/analytics/segments')

      return {
        success: true,
        segments: response.data.segments
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async createSegment(segmentData) {
    try {
      const response = await api.post('/analytics/segments', segmentData)

      return {
        success: true,
        segment: response.data.segment,
        message: 'Сегмент создан'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getSegmentAnalysis(segmentId, period = '30d') {
    try {
      const response = await api.get(`/analytics/segments/${segmentId}/analysis`, {
        params: { period }
      })

      return {
        success: true,
        analysis: response.data.analysis
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async compareSegments(segmentIds, period = '30d') {
    try {
      const response = await api.post('/analytics/segments/compare', {
        segmentIds,
        period
      })

      return {
        success: true,
        comparison: response.data.comparison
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
  // HEATMAPS
  // ===========================

  async getHeatmapData(page, period = '7d') {
    try {
      const response = await api.get('/analytics/heatmaps', {
        params: { page, period }
      })

      return {
        success: true,
        heatmap: response.data.heatmap
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getClickMap(page, period = '7d') {
    try {
      const response = await api.get('/analytics/clickmaps', {
        params: { page, period }
      })

      return {
        success: true,
        clickmap: response.data.clickmap
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getScrollMap(page, period = '7d') {
    try {
      const response = await api.get('/analytics/scrollmaps', {
        params: { page, period }
      })

      return {
        success: true,
        scrollmap: response.data.scrollmap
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
  // A/B TESTING
  // ===========================

  async getABTests() {
    try {
      const response = await api.get('/analytics/ab-tests')

      return {
        success: true,
        tests: response.data.tests
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getABTestResults(testId) {
    try {
      const response = await api.get(`/analytics/ab-tests/${testId}/results`)

      return {
        success: true,
        results: response.data.results
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async createABTest(testData) {
    try {
      const response = await api.post('/analytics/ab-tests', testData)

      return {
        success: true,
        test: response.data.test,
        message: 'A/B тест создан'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateABTest(testId, testData) {
    try {
      const response = await api.patch(`/analytics/ab-tests/${testId}`, testData)

      return {
        success: true,
        test: response.data.test,
        message: 'A/B тест обновлен'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async stopABTest(testId) {
    try {
      const response = await api.post(`/analytics/ab-tests/${testId}/stop`)

      return {
        success: true,
        test: response.data.test,
        message: 'A/B тест остановлен'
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
  // ATTRIBUTION
  // ===========================

  async getAttributionReport(model = 'last_touch', period = '30d') {
    try {
      const response = await api.get('/analytics/attribution', {
        params: { model, period }
      })

      return {
        success: true,
        attribution: response.data.attribution
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getChannelAttribution(period = '30d') {
    try {
      const response = await api.get('/analytics/attribution/channels', {
        params: { period }
      })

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

  // ===========================
  // PREDICTIONS
  // ===========================

  async getPredictions(metricName, horizon = '7d') {
    try {
      const response = await api.get('/analytics/predictions', {
        params: { metricName, horizon }
      })

      return {
        success: true,
        predictions: response.data.predictions
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getChurnPrediction(userId) {
    try {
      const response = await api.get(`/analytics/predictions/churn/${userId}`)

      return {
        success: true,
        prediction: response.data.prediction
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getLifetimeValuePrediction(userId) {
    try {
      const response = await api.get(`/analytics/predictions/ltv/${userId}`)

      return {
        success: true,
        prediction: response.data.prediction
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
  // ANOMALY DETECTION
  // ===========================

  async getAnomalies(metricName, period = '30d', sensitivity = 'medium') {
    try {
      const response = await api.get('/analytics/anomalies', {
        params: { metricName, period, sensitivity }
      })

      return {
        success: true,
        anomalies: response.data.anomalies
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getAnomalyAlerts() {
    try {
      const response = await api.get('/analytics/anomalies/alerts')

      return {
        success: true,
        alerts: response.data.alerts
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
  // GOALS & KPIs
  // ===========================

  async getGoals() {
    try {
      const response = await api.get('/analytics/goals')

      return {
        success: true,
        goals: response.data.goals
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async createGoal(goalData) {
    try {
      const response = await api.post('/analytics/goals', goalData)

      return {
        success: true,
        goal: response.data.goal,
        message: 'Цель создана'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateGoal(goalId, goalData) {
    try {
      const response = await api.patch(`/analytics/goals/${goalId}`, goalData)

      return {
        success: true,
        goal: response.data.goal,
        message: 'Цель обновлена'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteGoal(goalId) {
    try {
      await api.delete(`/analytics/goals/${goalId}`)

      return {
        success: true,
        message: 'Цель удалена'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async getGoalProgress(goalId) {
    try {
      const response = await api.get(`/analytics/goals/${goalId}/progress`)

      return {
        success: true,
        progress: response.data.progress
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
  // ALERTS & NOTIFICATIONS
  // ===========================

  async getAlerts() {
    try {
      const response = await api.get('/analytics/alerts')

      return {
        success: true,
        alerts: response.data.alerts
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async createAlert(alertData) {
    try {
      const response = await api.post('/analytics/alerts', alertData)

      return {
        success: true,
        alert: response.data.alert,
        message: 'Оповещение создано'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async updateAlert(alertId, alertData) {
    try {
      const response = await api.patch(`/analytics/alerts/${alertId}`, alertData)

      return {
        success: true,
        alert: response.data.alert,
        message: 'Оповещение обновлено'
      }
    } catch (error) {
      const apiError = handleAPIError(error)
      return {
        success: false,
        error: apiError.message
      }
    }
  }

  async deleteAlert(alertId) {
    try {
      await api.delete(`/analytics/alerts/${alertId}`)

      return {
        success: true,
        message: 'Оповещение удалено'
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
  // EXPORTS
  // ===========================

  async exportData(exportType, params = {}) {
    try {
      const response = await api.post('/analytics/export', {
        exportType,
        ...params
      }, {
        responseType: 'blob'
      })

      // Create download link
      const url = window.URL.createObjectURL(new Blob([response.data]))
      const link = document.createElement('a')
      link.href = url
      link.setAttribute('download', `analytics-${exportType}-${Date.now()}.csv`)
      document.body.appendChild(link)
      link.click()
      link.remove()
      window.URL.revokeObjectURL(url)

      return {
        success: true,
        message: 'Данные экспортированы'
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
  // LOCAL ANALYTICS
  // ===========================

  calculateLocalMetrics() {
    const metrics = {
      sessionDuration: this.getSessionDuration(),
      pageViewCount: this.pageViews.length,
      eventCount: this.userActions.length,
      averageTimePerPage: this.pageViews.length > 0 
        ? this.getSessionDuration() / this.pageViews.length 
        : 0
    }

    return metrics
  }

  getEngagementScore() {
    const sessionMinutes = this.getSessionDuration() / (1000 * 60)
    const pageViews = this.pageViews.length
    const actions = this.userActions.length

    // Simple engagement score calculation
    let score = 0
    
    // Time spent (max 40 points)
    score += Math.min(sessionMinutes * 2, 40)
    
    // Page views (max 30 points)
    score += Math.min(pageViews * 5, 30)
    
    // Actions (max 30 points)
    score += Math.min(actions * 3, 30)

    return Math.min(Math.round(score), 100)
  }

  getBounceRate() {
    if (this.pageViews.length === 0) return 0
    
    const singlePageSessions = this.pageViews.length === 1 && 
                                this.getSessionDuration() < 30000 // Less than 30 seconds
    
    return singlePageSessions ? 100 : 0
  }

  // ===========================
  // DATA PROCESSING
  // ===========================

  processTimeSeriesData(data, granularity = 'day') {
    const processed = {}

    data.forEach(item => {
      const date = new Date(item.timestamp)
      let key

      switch (granularity) {
        case 'hour':
          key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()} ${date.getHours()}:00`
          break
        case 'day':
          key = `${date.getFullYear()}-${date.getMonth() + 1}-${date.getDate()}`
          break
        case 'week':
          const weekNumber = this.getWeekNumber(date)
          key = `${date.getFullYear()}-W${weekNumber}`
          break
        case 'month':
          key = `${date.getFullYear()}-${date.getMonth() + 1}`
          break
        default:
          key = date.toISOString()
      }

      if (!processed[key]) {
        processed[key] = []
      }

      processed[key].push(item)
    })

    return processed
  }

  getWeekNumber(date) {
    const d = new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate()))
    const dayNum = d.getUTCDay() || 7
    d.setUTCDate(d.getUTCDate() + 4 - dayNum)
    const yearStart = new Date(Date.UTC(d.getUTCFullYear(), 0, 1))
    return Math.ceil((((d - yearStart) / 86400000) + 1) / 7)
  }

  aggregateMetrics(data, aggregationType = 'sum') {
    if (!data || data.length === 0) return 0

    switch (aggregationType) {
      case 'sum':
        return data.reduce((sum, item) => sum + (item.value || 0), 0)
      
      case 'average':
        const sum = data.reduce((total, item) => total + (item.value || 0), 0)
        return sum / data.length
      
      case 'min':
        return Math.min(...data.map(item => item.value || 0))
      
      case 'max':
        return Math.max(...data.map(item => item.value || 0))
      
      case 'count':
        return data.length
      
      default:
        return 0
    }
  }

  calculateGrowthRate(currentValue, previousValue) {
    if (previousValue === 0) return currentValue > 0 ? 100 : 0
    
    return ((currentValue - previousValue) / previousValue) * 100
  }

  calculatePercentile(data, percentile) {
    if (!data || data.length === 0) return 0
    
    const sorted = [...data].sort((a, b) => a - b)
    const index = Math.ceil((percentile / 100) * sorted.length) - 1
    
    return sorted[index]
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

  formatNumber(number, decimals = 0) {
    return new Intl.NumberFormat('ru-RU', {
      minimumFractionDigits: decimals,
      maximumFractionDigits: decimals
    }).format(number)
  }

  formatPercentage(value, decimals = 1) {
    return `${this.formatNumber(value, decimals)}%`
  }

  formatCurrency(amount, currency = 'RUB') {
    return new Intl.NumberFormat('ru-RU', {
      style: 'currency',
      currency
    }).format(amount)
  }

  formatDuration(milliseconds) {
    const seconds = Math.floor(milliseconds / 1000)
    const minutes = Math.floor(seconds / 60)
    const hours = Math.floor(minutes / 60)
    const days = Math.floor(hours / 24)

    if (days > 0) return `${days}д ${hours % 24}ч`
    if (hours > 0) return `${hours}ч ${minutes % 60}м`
    if (minutes > 0) return `${minutes}м ${seconds % 60}с`
    return `${seconds}с`
  }

  formatBytes(bytes, decimals = 2) {
    if (bytes === 0) return '0 Bytes'

    const k = 1024
    const sizes = ['Bytes', 'KB', 'MB', 'GB', 'TB']
    const i = Math.floor(Math.log(bytes) / Math.log(k))

    return `${parseFloat((bytes / Math.pow(k, i)).toFixed(decimals))} ${sizes[i]}`
  }

  getMetricTrend(currentValue, previousValue) {
    if (previousValue === 0) {
      return currentValue > 0 ? 'up' : 'neutral'
    }

    const change = ((currentValue - previousValue) / previousValue) * 100

    if (Math.abs(change) < 5) return 'neutral'
    return change > 0 ? 'up' : 'down'
  }

  getMetricColor(trend, isPositiveTrendGood = true) {
    if (trend === 'neutral') return 'gray'
    
    if (isPositiveTrendGood) {
      return trend === 'up' ? 'green' : 'red'
    } else {
      return trend === 'up' ? 'red' : 'green'
    }
  }

  // ===========================
  // VALIDATION
  // ===========================

  validateEventData(eventData) {
    const errors = []

    if (!eventData.eventName) {
      errors.push('Event name is required')
    }

    if (eventData.eventName && typeof eventData.eventName !== 'string') {
      errors.push('Event name must be a string')
    }

    if (eventData.eventData && typeof eventData.eventData !== 'object') {
      errors.push('Event data must be an object')
    }

    return {
      isValid: errors.length === 0,
      errors
    }
  }

  // ===========================
  // DEBUGGING
  // ===========================

  debugAnalytics() {
    console.group('🔍 Analytics Debug')
    console.log('Session ID:', this.sessionId)
    console.log('Session Duration:', this.formatDuration(this.getSessionDuration()))
    console.log('Page Views:', this.pageViews.length)
    console.log('User Actions:', this.userActions.length)
    console.log('Event Queue:', this.eventQueue.length)
    console.log('Engagement Score:', this.getEngagementScore())
    console.log('Local Metrics:', this.calculateLocalMetrics())
    console.groupEnd()
  }

  getDebugInfo() {
    return {
      sessionId: this.sessionId,
      sessionDuration: this.getSessionDuration(),
      pageViews: this.pageViews,
      userActions: this.userActions,
      eventQueue: this.eventQueue,
      cacheSize: this.cache.size,
            engagementScore: this.getEngagementScore(),
      localMetrics: this.calculateLocalMetrics()
    }
  }

  // ===========================
  // PRIVACY & CONSENT
  // ===========================

  setTrackingConsent(hasConsent) {
    localStorage.setItem('analyticsConsent', JSON.stringify({
      hasConsent,
      timestamp: Date.now()
    }))

    if (!hasConsent) {
      this.clearAllData()
    }
  }

  getTrackingConsent() {
    try {
      const consent = JSON.parse(localStorage.getItem('analyticsConsent') || '{}')
      return consent.hasConsent || false
    } catch (error) {
      return false
    }
  }

  anonymizeUserData(data) {
    const anonymized = { ...data }

    // Remove PII fields
    delete anonymized.email
    delete anonymized.phone
    delete anonymized.fullName
    delete anonymized.address
    delete anonymized.ipAddress

    // Hash user ID
    if (anonymized.userId) {
      anonymized.userId = this.hashString(anonymized.userId)
    }

    return anonymized
  }

  hashString(str) {
    let hash = 0
    for (let i = 0; i < str.length; i++) {
      const char = str.charCodeAt(i)
      hash = ((hash << 5) - hash) + char
      hash = hash & hash
    }
    return `hashed_${Math.abs(hash)}`
  }

  clearAllData() {
    this.eventQueue = []
    this.pageViews = []
    this.userActions = []
    this.clearCache()
    localStorage.removeItem('analyticsEvents')
  }

  // ===========================
  // CUSTOM DIMENSIONS
  // ===========================

  setCustomDimension(key, value) {
    const dimensions = this.getCustomDimensions()
    dimensions[key] = value
    localStorage.setItem('analyticsCustomDimensions', JSON.stringify(dimensions))
  }

  getCustomDimensions() {
    try {
      return JSON.parse(localStorage.getItem('analyticsCustomDimensions') || '{}')
    } catch (error) {
      return {}
    }
  }

  removeCustomDimension(key) {
    const dimensions = this.getCustomDimensions()
    delete dimensions[key]
    localStorage.setItem('analyticsCustomDimensions', JSON.stringify(dimensions))
  }

  // ===========================
  // USER PROPERTIES
  // ===========================

  setUserProperty(key, value) {
    const properties = this.getUserProperties()
    properties[key] = value
    localStorage.setItem('analyticsUserProperties', JSON.stringify(properties))
  }

  getUserProperties() {
    try {
      return JSON.parse(localStorage.getItem('analyticsUserProperties') || '{}')
    } catch (error) {
      return {}
    }
  }

  removeUserProperty(key) {
    const properties = this.getUserProperties()
    delete properties[key]
    localStorage.setItem('analyticsUserProperties', JSON.stringify(properties))
  }

  // ===========================
  // SESSION RECORDING
  // ===========================

  startSessionRecording() {
    if (!this.getTrackingConsent()) {
      console.warn('Cannot start session recording without consent')
      return
    }

    this.isRecording = true
    this.recordingStartTime = Date.now()

    // Track mouse movements
    document.addEventListener('mousemove', this.recordMouseMove.bind(this))
    
    // Track clicks
    document.addEventListener('click', this.recordClick.bind(this))
    
    // Track scrolls
    window.addEventListener('scroll', this.recordScroll.bind(this))
  }

  stopSessionRecording() {
    this.isRecording = false

    document.removeEventListener('mousemove', this.recordMouseMove.bind(this))
    document.removeEventListener('click', this.recordClick.bind(this))
    window.removeEventListener('scroll', this.recordScroll.bind(this))
  }

  recordMouseMove(event) {
    if (!this.isRecording) return

    // Throttle mouse move events
    if (this.lastMouseMove && Date.now() - this.lastMouseMove < 100) {
      return
    }

    this.lastMouseMove = Date.now()

    this.trackEvent('mouse_move', {
      x: event.clientX,
      y: event.clientY,
      timestamp: Date.now() - this.recordingStartTime
    })
  }

  recordClick(event) {
    if (!this.isRecording) return

    this.trackEvent('click_recorded', {
      x: event.clientX,
      y: event.clientY,
      target: event.target.tagName,
      targetId: event.target.id,
      targetClass: event.target.className,
      timestamp: Date.now() - this.recordingStartTime
    })
  }

  recordScroll() {
    if (!this.isRecording) return

    // Throttle scroll events
    if (this.lastScroll && Date.now() - this.lastScroll < 200) {
      return
    }

    this.lastScroll = Date.now()

    this.trackEvent('scroll_recorded', {
      scrollY: window.scrollY,
      scrollX: window.scrollX,
      timestamp: Date.now() - this.recordingStartTime
    })
  }

  // ===========================
  // RAGE CLICKS DETECTION
  // ===========================

  detectRageClicks() {
    let clickCount = 0
    let clickTimer = null
    const clickThreshold = 5
    const timeWindow = 1000 // 1 second

    document.addEventListener('click', (event) => {
      clickCount++

      if (clickTimer) {
        clearTimeout(clickTimer)
      }

      clickTimer = setTimeout(() => {
        if (clickCount >= clickThreshold) {
          this.trackEvent('rage_click', {
            element: event.target.tagName,
            elementId: event.target.id,
            clickCount,
            x: event.clientX,
            y: event.clientY
          }, { priority: 'high' })
        }
        clickCount = 0
      }, timeWindow)
    })
  }

  // ===========================
  // DEAD CLICKS DETECTION
  // ===========================

  detectDeadClicks() {
    document.addEventListener('click', (event) => {
      const element = event.target

      // Check if element is clickable but has no action
      const isClickable = element.tagName === 'A' || 
                         element.tagName === 'BUTTON' ||
                         element.onclick !== null ||
                         element.style.cursor === 'pointer'

      if (!isClickable) return

      // Check if navigation happened
      const currentUrl = window.location.href
      
      setTimeout(() => {
        if (window.location.href === currentUrl) {
          this.trackEvent('dead_click', {
            element: element.tagName,
            elementId: element.id,
            elementClass: element.className,
            x: event.clientX,
            y: event.clientY
          })
        }
      }, 500)
    })
  }

  // ===========================
  // FORM ANALYTICS
  // ===========================

  trackFormInteraction(formName) {
    const form = document.querySelector(`form[name="${formName}"]`)
    if (!form) return

    let formStartTime = null
    let fieldInteractions = {}

    // Track form start
    form.addEventListener('focusin', (event) => {
      if (!formStartTime) {
        formStartTime = Date.now()
        this.trackEvent('form_start', { formName })
      }
    }, { once: true })

    // Track field interactions
    form.querySelectorAll('input, textarea, select').forEach(field => {
      field.addEventListener('focus', () => {
        fieldInteractions[field.name] = {
          focused: true,
          focusTime: Date.now()
        }
      })

      field.addEventListener('blur', () => {
        if (fieldInteractions[field.name]) {
          fieldInteractions[field.name].blurTime = Date.now()
          fieldInteractions[field.name].timeSpent = 
            fieldInteractions[field.name].blurTime - fieldInteractions[field.name].focusTime
        }
      })

      field.addEventListener('change', () => {
        if (fieldInteractions[field.name]) {
          fieldInteractions[field.name].changed = true
        }
      })
    })

    // Track form submission
    form.addEventListener('submit', (event) => {
      const timeToComplete = formStartTime ? Date.now() - formStartTime : 0

      this.trackEvent('form_complete', {
        formName,
        timeToComplete,
        fieldCount: Object.keys(fieldInteractions).length,
        filledFields: Object.values(fieldInteractions).filter(f => f.changed).length,
        fieldInteractions
      })
    })

    // Track form abandonment
    window.addEventListener('beforeunload', () => {
      if (formStartTime && Object.keys(fieldInteractions).length > 0) {
        const filledFields = Object.values(fieldInteractions).filter(f => f.changed).length
        
        if (filledFields > 0) {
          this.trackEvent('form_abandon', {
            formName,
            timeSpent: Date.now() - formStartTime,
            fieldCount: Object.keys(fieldInteractions).length,
            filledFields,
            abandonedAt: Object.keys(fieldInteractions).find(key => 
              fieldInteractions[key].focused && !fieldInteractions[key].changed
            )
          })
        }
      }
    })
  }

  // ===========================
  // ELEMENT VISIBILITY TRACKING
  // ===========================

  trackElementVisibility(selector, elementName) {
    const observer = new IntersectionObserver((entries) => {
      entries.forEach(entry => {
        if (entry.isIntersecting) {
          this.trackEvent('element_visible', {
            elementName,
            selector,
            visibilityRatio: entry.intersectionRatio
          })
        }
      })
    }, { threshold: [0.5, 1.0] })

    const element = document.querySelector(selector)
    if (element) {
      observer.observe(element)
    }

    return observer
  }

  // ===========================
  // TIME ON PAGE TRACKING
  // ===========================

  trackTimeOnPage(pageName) {
    const startTime = Date.now()
    let isActive = true
    let totalActiveTime = 0
    let lastActiveTime = startTime

    // Track when user becomes inactive
    const events = ['mousedown', 'mousemove', 'keypress', 'scroll', 'touchstart']
    
    const updateActivity = () => {
      if (!isActive) {
        isActive = true
        lastActiveTime = Date.now()
      }
    }

    events.forEach(event => {
      document.addEventListener(event, updateActivity)
    })

    // Check for inactivity every second
    const inactivityTimer = setInterval(() => {
      if (isActive && Date.now() - lastActiveTime > 30000) {
        // User inactive for 30 seconds
        isActive = false
        totalActiveTime += Date.now() - lastActiveTime
      }
    }, 1000)

    // Track on page exit
    window.addEventListener('beforeunload', () => {
      clearInterval(inactivityTimer)
      
      if (isActive) {
        totalActiveTime += Date.now() - lastActiveTime
      }

      this.trackEvent('time_on_page', {
        pageName,
        totalTime: Date.now() - startTime,
        activeTime: totalActiveTime,
        engagementRate: (totalActiveTime / (Date.now() - startTime)) * 100
      })

      events.forEach(event => {
        document.removeEventListener(event, updateActivity)
      })
    })
  }

  // ===========================
  // ERROR BOUNDARY TRACKING
  // ===========================

  setupErrorTracking() {
    // Track JavaScript errors
    window.addEventListener('error', (event) => {
      this.trackError('javascript_error', event.message, event.error?.stack)
    })

    // Track unhandled promise rejections
    window.addEventListener('unhandledrejection', (event) => {
      this.trackError('unhandled_rejection', event.reason?.message || 'Unknown error', event.reason?.stack)
    })

    // Track React errors (if using React)
    if (window.React) {
      const originalConsoleError = console.error
      console.error = (...args) => {
        const errorMessage = args.join(' ')
        if (errorMessage.includes('React')) {
          this.trackError('react_error', errorMessage)
        }
        originalConsoleError.apply(console, args)
      }
    }
  }

  // ===========================
  // NETWORK MONITORING
  // ===========================

  monitorNetworkPerformance() {
    if (!window.PerformanceObserver) return

    const observer = new PerformanceObserver((list) => {
      list.getEntries().forEach((entry) => {
        if (entry.entryType === 'resource') {
          this.trackPerformance('resource_load', entry.duration, 'ms')
          
          if (entry.duration > 3000) {
            this.trackEvent('slow_resource', {
              url: entry.name,
              duration: entry.duration,
              type: entry.initiatorType
            })
          }
        }
      })
    })

    observer.observe({ entryTypes: ['resource'] })
  }

  // ===========================
  // DEVICE & BROWSER INFO
  // ===========================

  getDeviceInfo() {
    return {
      userAgent: navigator.userAgent,
      platform: navigator.platform,
      language: navigator.language,
      cookieEnabled: navigator.cookieEnabled,
      onLine: navigator.onLine,
      screenWidth: window.screen.width,
      screenHeight: window.screen.height,
      viewportWidth: window.innerWidth,
      viewportHeight: window.innerHeight,
      devicePixelRatio: window.devicePixelRatio,
      colorDepth: window.screen.colorDepth,
      timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
      touchSupport: 'ontouchstart' in window
    }
  }

  getBrowserInfo() {
    const ua = navigator.userAgent
    let browser = 'Unknown'
    let version = 'Unknown'

    if (ua.indexOf('Firefox') > -1) {
      browser = 'Firefox'
      version = ua.match(/Firefox\/([0-9.]+)/)?.[1] || 'Unknown'
    } else if (ua.indexOf('Chrome') > -1) {
      browser = 'Chrome'
      version = ua.match(/Chrome\/([0-9.]+)/)?.[1] || 'Unknown'
    } else if (ua.indexOf('Safari') > -1) {
      browser = 'Safari'
      version = ua.match(/Version\/([0-9.]+)/)?.[1] || 'Unknown'
    } else if (ua.indexOf('Edge') > -1) {
      browser = 'Edge'
      version = ua.match(/Edge\/([0-9.]+)/)?.[1] || 'Unknown'
    }

    return { browser, version }
  }

  getConnectionInfo() {
    const connection = navigator.connection || navigator.mozConnection || navigator.webkitConnection

    if (!connection) {
      return { type: 'unknown' }
    }

    return {
      type: connection.effectiveType,
      downlink: connection.downlink,
      rtt: connection.rtt,
      saveData: connection.saveData
    }
  }

  // ===========================
  // GEOLOCATION
  // ===========================

  async getGeolocation() {
    try {
      const response = await fetch('https://ipapi.co/json/')
      const data = await response.json()

      return {
        country: data.country_name,
        countryCode: data.country_code,
        city: data.city,
        region: data.region,
        timezone: data.timezone,
        latitude: data.latitude,
        longitude: data.longitude
      }
    } catch (error) {
      console.error('Error getting geolocation:', error)
      return null
    }
  }

  // ===========================
  // BATCH PROCESSING
  // ===========================

  async flushEventQueue() {
    if (this.eventQueue.length > 0) {
      await this.processEventQueue()
    }
  }

  // Auto-flush on page unload
  setupAutoFlush() {
    window.addEventListener('beforeunload', () => {
      this.flushEventQueue()
    })

    // Also flush periodically
    setInterval(() => {
      if (this.eventQueue.length > 0) {
        this.processEventQueue()
      }
    }, 30000) // Every 30 seconds
  }

  // ===========================
  // INITIALIZATION
  // ===========================

  async initialize(config = {}) {
    // Check consent
    if (!this.getTrackingConsent() && config.requireConsent !== false) {
      console.warn('Analytics tracking disabled - no user consent')
      return
    }

    // Set up auto-flush
    this.setupAutoFlush()

    // Track page load performance
    window.addEventListener('load', () => {
      this.trackPageLoadTime()
    })

    // Set up error tracking
    if (config.trackErrors !== false) {
      this.setupErrorTracking()
    }

    // Monitor network performance
    if (config.trackPerformance !== false) {
      this.monitorNetworkPerformance()
    }

    // Detect rage clicks
    if (config.detectRageClicks) {
      this.detectRageClicks()
    }

    // Detect dead clicks
    if (config.detectDeadClicks) {
      this.detectDeadClicks()
    }

    // Track device info
    const deviceInfo = this.getDeviceInfo()
    const browserInfo = this.getBrowserInfo()
    const connectionInfo = this.getConnectionInfo()

    this.setUserProperty('device', deviceInfo)
    this.setUserProperty('browser', browserInfo)
    this.setUserProperty('connection', connectionInfo)

    // Track initial page view
    this.trackPageView(window.location.pathname)

    // Get geolocation if enabled
    if (config.trackGeolocation) {
      const geo = await this.getGeolocation()
      if (geo) {
        this.setUserProperty('location', geo)
      }
    }

    console.log('📊 Analytics Service initialized')
  }

  // ===========================
  // CLEANUP
  // ===========================

  destroy() {
    this.stopSessionRecording()
    this.flushEventQueue()
    this.clearCache()
  }
}

// ===========================
// CREATE AND EXPORT INSTANCE
// ===========================

const analyticsService = new AnalyticsService()

export default analyticsService

export {
  analyticsService as default,
  AnalyticsService
}

// ===========================
// ANALYTICS CONSTANTS
// ===========================

export const ANALYTICS_EVENTS = {
  // Page events
  PAGE_VIEW: 'page_view',
  PAGE_EXIT: 'page_exit',
  
  // User actions
  CLICK: 'click',
  SEARCH: 'search',
  FORM_SUBMIT: 'form_submit',
  DOWNLOAD: 'download',
  SHARE: 'share',
  
  // Video events
  VIDEO_PLAY: 'video_play',
  VIDEO_PAUSE: 'video_pause',
  VIDEO_COMPLETE: 'video_complete',
  
  // E-commerce events
  PRODUCT_VIEW: 'product_view',
  ADD_TO_CART: 'add_to_cart',
  REMOVE_FROM_CART: 'remove_from_cart',
  CHECKOUT_START: 'checkout_start',
  PURCHASE: 'purchase',
  
  // Engagement
  USER_ENGAGEMENT: 'user_engagement',
  FEATURE_USAGE: 'feature_usage',
  CONVERSION: 'conversion',
  
  // Performance
  PERFORMANCE: 'performance',
  API_CALL: 'api_call',
  ERROR: 'error',
  
  // Behavior
  RAGE_CLICK: 'rage_click',
  DEAD_CLICK: 'dead_click',
  SCROLL: 'scroll',
  TIME_ON_PAGE: 'time_on_page'
}

export const ANALYTICS_PERIODS = {
  TODAY: 'today',
  YESTERDAY: 'yesterday',
  LAST_7_DAYS: '7d',
  LAST_30_DAYS: '30d',
  LAST_90_DAYS: '90d',
  THIS_MONTH: 'this_month',
  LAST_MONTH: 'last_month',
  THIS_YEAR: 'this_year',
  CUSTOM: 'custom'
}

export const ANALYTICS_METRICS = {
  PAGE_VIEWS: 'page_views',
  UNIQUE_VISITORS: 'unique_visitors',
  SESSIONS: 'sessions',
  BOUNCE_RATE: 'bounce_rate',
  AVG_SESSION_DURATION: 'avg_session_duration',
  CONVERSION_RATE: 'conversion_rate',
  ENGAGEMENT_RATE: 'engagement_rate'
}

export const CHART_TYPES = {
  LINE: 'line',
  BAR: 'bar',
  PIE: 'pie',
  AREA: 'area',
  DONUT: 'donut',
  SCATTER: 'scatter',
  HEATMAP: 'heatmap'
}

// ===========================
// UTILITY FUNCTIONS
// ===========================

export const initializeAnalytics = async (config = {}) => {
  await analyticsService.initialize(config)
  return analyticsService
}

export const trackPageView = (pageName, pageData) => {
  analyticsService.trackPageView(pageName, pageData)
}

export const trackEvent = (eventName, eventData, options) => {
  analyticsService.trackEvent(eventName, eventData, options)
}

export const trackConversion = (goalName, goalValue, goalData) => {
  analyticsService.trackConversion(goalName, goalValue, goalData)
}

export const setUserProperty = (key, value) => {
  analyticsService.setUserProperty(key, value)
}

export const setTrackingConsent = (hasConsent) => {
  analyticsService.setTrackingConsent(hasConsent)
}
