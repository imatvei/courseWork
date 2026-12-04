import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import {
  ChartBarIcon,
  ArrowTrendingUpIcon,
  ArrowTrendingDownIcon,
  UsersIcon,
  RocketLaunchIcon,
  LightBulbIcon,
  EyeIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  ClockIcon,
  SparklesIcon,
  TrophyIcon,
  UserGroupIcon,
  BriefcaseIcon,
  CheckCircleIcon,
  XCircleIcon,
  ArrowPathIcon,
  ArrowDownTrayIcon,
  ShareIcon,
  PresentationChartLineIcon,
  CursorArrowRaysIcon,
  BoltIcon,
  ShieldCheckIcon
} from '@heroicons/react/24/outline'
import {
  FireIcon as FireIconSolid,
  TrophyIcon as TrophyIconSolid
} from '@heroicons/react/24/solid'
import {
  LineChart,
  Line,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer
} from 'recharts'

export default function Analytics() {
  const { user } = useAuth()
  const { showNotification } = useNotification()

  const [loading, setLoading] = useState(true)
  const [timeRange, setTimeRange] = useState('7d')
  const [selectedMetric, setSelectedMetric] = useState('overview')
  const [analyticsData, setAnalyticsData] = useState(null)

  const timeRanges = [
    { id: '7d', label: '7 дней' },
    { id: '30d', label: '30 дней' },
    { id: '90d', label: '90 дней' },
    { id: '1y', label: '1 год' },
    { id: 'all', label: 'Все время' }
  ]

  const metricCategories = [
    { id: 'overview', label: 'Обзор', icon: ChartBarIcon },
    { id: 'projects', label: 'Проекты', icon: RocketLaunchIcon },
    { id: 'ideas', label: 'Идеи', icon: LightBulbIcon },
    { id: 'teams', label: 'Команды', icon: UserGroupIcon },
    { id: 'engagement', label: 'Вовлеченность', icon: CursorArrowRaysIcon },
    { id: 'performance', label: 'Производительность', icon: BoltIcon }
  ]

  useEffect(() => {
    const fetchAnalytics = async () => {
      try {
        setLoading(true)
        await new Promise(resolve => setTimeout(resolve, 1000))

        const mockData = {
          overview: {
            totalViews: 45632,
            totalLikes: 3421,
            totalComments: 892,
            totalShares: 234,
            viewsChange: 12.5,
            likesChange: 8.3,
            commentsChange: -2.1,
            sharesChange: 15.7
          },
          projects: {
            total: 24,
            active: 8,
            completed: 12,
            archived: 4,
            avgCompletionTime: 45,
            successRate: 87.5,
            totalTeamMembers: 156,
            avgTeamSize: 6.5
          },
          ideas: {
            total: 67,
            accepted: 34,
            inReview: 18,
            rejected: 15,
            avgVotes: 234,
            avgComments: 45,
            conversionRate: 50.7,
            topCategory: 'AI & ML'
          },
          teams: {
            total: 12,
            avgSize: 8.3,
            totalMembers: 98,
            activeTeams: 9,
            avgProjectsPerTeam: 2.8,
            topPerformingTeam: 'InnovateLab'
          },
          engagement: {
            avgSessionDuration: 342,
            bounceRate: 34.2,
            returnRate: 67.8,
            avgInteractionsPerVisit: 5.6,
            mostActiveDay: 'Понедельник',
            peakHour: '14:00-15:00'
          },
          performance: {
            pageLoadTime: 1.2,
            apiResponseTime: 234,
            errorRate: 0.3,
            uptime: 99.8,
            cacheHitRate: 87.4
          },
          timeSeriesData: {
            views: [
              { date: '01.01', value: 1200 },
              { date: '02.01', value: 1400 },
              { date: '03.01', value: 1100 },
              { date: '04.01', value: 1600 },
              { date: '05.01', value: 1800 },
              { date: '06.01', value: 2100 },
              { date: '07.01', value: 2400 }
            ],
            engagement: [
              { date: '01.01', likes: 120, comments: 45, shares: 23 },
              { date: '02.01', likes: 140, comments: 52, shares: 28 },
              { date: '03.01', likes: 110, comments: 38, shares: 19 },
              { date: '04.01', likes: 160, comments: 61, shares: 34 },
              { date: '05.01', likes: 180, comments: 72, shares: 41 },
              { date: '06.01', likes: 210, comments: 85, shares: 48 },
              { date: '07.01', likes: 240, comments: 98, shares: 56 }
            ],
            projects: [
              { month: 'Янв', created: 4, completed: 2, active: 5 },
              { month: 'Фев', created: 6, completed: 3, active: 8 },
              { month: 'Мар', created: 5, completed: 4, active: 9 },
              { month: 'Апр', created: 8, completed: 5, active: 12 },
              { month: 'Май', created: 7, completed: 6, active: 13 },
              { month: 'Июн', created: 9, completed: 7, active: 15 }
            ]
          },
          categoryDistribution: [
            { name: 'AI & ML', value: 35, color: '#8B5CF6' },
            { name: 'Web Dev', value: 25, color: '#3B82F6' },
            { name: 'Mobile', value: 20, color: '#10B981' },
            { name: 'Design', value: 12, color: '#F59E0B' },
            { name: 'Other', value: 8, color: '#6B7280' }
          ],
          topContent: [
            { id: 1, title: 'AI Task Manager', type: 'project', views: 12543, likes: 892, comments: 156, engagement: 89 },
            { id: 2, title: 'Smart Home Integration', type: 'idea', views: 9876, likes: 678, comments: 134, engagement: 92 },
            { id: 3, title: 'E-commerce Platform', type: 'project', views: 8765, likes: 543, comments: 98, engagement: 85 },
            { id: 4, title: 'Blockchain Voting System', type: 'idea', views: 7654, likes: 489, comments: 87, engagement: 88 },
            { id: 5, title: 'Healthcare App', type: 'project', views: 6543, likes: 421, comments: 76, engagement: 82 }
          ],
          recentActivity: [
            { id: 1, type: 'project_created', user: 'Анна С.', action: 'создала проект', target: 'AI Chat Bot', timestamp: '2024-01-15T10:30:00', icon: RocketLaunchIcon, color: 'text-blue-600' },
            { id: 2, type: 'idea_accepted', user: 'Игорь П.', action: 'принял идею', target: 'Voice Assistant', timestamp: '2024-01-15T09:15:00', icon: CheckCircleIcon, color: 'text-green-600' },
            { id: 3, type: 'team_joined', user: 'Мария К.', action: 'присоединилась к команде', target: 'InnovateLab', timestamp: '2024-01-15T08:45:00', icon: UserGroupIcon, color: 'text-purple-600' },
            { id: 4, type: 'comment_added', user: 'Дмитрий Л.', action: 'оставил комментарий', target: 'Design System', timestamp: '2024-01-14T16:20:00', icon: ChatBubbleLeftIcon, color: 'text-indigo-600' }
          ]
        }

        setAnalyticsData(mockData)
      } catch (error) {
        console.error('Error fetching analytics:', error)
        showNotification('Ошибка загрузки аналитики', 'error')
      } finally {
        setLoading(false)
      }
    }

    fetchAnalytics()
  }, [timeRange, showNotification])

  const formatTimeAgo = (timestamp) => {
    const now = new Date()
    const date = new Date(timestamp)
    const diff = Math.floor((now - date) / 1000)
    if (diff < 60) return 'только что'
    if (diff < 3600) return `${Math.floor(diff / 60)} мин назад`
    if (diff < 86400) return `${Math.floor(diff / 3600)} ч назад`
    return `${Math.floor(diff / 86400)} дн назад`
  }

  const handleExport = () => {
    showNotification('Данные экспортированы в CSV', 'success')
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка аналитики...</p>
        </div>
      </div>
    )
  }

  if (!analyticsData) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <ChartBarIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">Данные недоступны</h3>
          <p className="text-gray-600 dark:text-gray-400">Попробуйте обновить страницу</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <div className="inline-flex items-center gap-2 px-3 py-1 bg-white/20 backdrop-blur-sm rounded-full mb-3">
                <SparklesIcon className="w-4 h-4" />
                <span className="text-sm font-medium">Аналитика и статистика</span>
              </div>
              <h1 className="text-4xl font-bold mb-2">Панель аналитики</h1>
              <p className="text-white/90">Отслеживайте свой прогресс и результаты</p>
            </div>
            <div className="flex items-center gap-3">
              <button onClick={handleExport} className="flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 backdrop-blur-sm rounded-lg transition-colors font-medium">
                <ArrowDownTrayIcon className="w-5 h-5" />
                <span>Экспорт</span>
              </button>
              <button className="flex items-center gap-2 px-4 py-2 bg-white text-indigo-600 rounded-lg hover:bg-gray-100 transition-colors font-medium">
                <ShareIcon className="w-5 h-5" />
                <span>Поделиться</span>
              </button>
            </div>
          </div>

          <div className="mt-6 flex items-center gap-2 overflow-x-auto">
            {timeRanges.map((range) => (
              <button
                key={range.id}
                onClick={() => setTimeRange(range.id)}
                className={`px-4 py-2 rounded-lg font-medium whitespace-nowrap transition-all ${
                  timeRange === range.id ? 'bg-white text-indigo-600 shadow-lg' : 'bg-white/20 hover:bg-white/30 backdrop-blur-sm'
                }`}
              >
                {range.label}
              </button>
            ))}
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Metric tabs */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md mb-8 overflow-x-auto">
          <div className="flex items-center gap-2 p-2">
            {metricCategories.map((category) => {
              const Icon = category.icon
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedMetric(category.id)}
                  className={`flex items-center gap-2 px-4 py-3 rounded-lg font-medium whitespace-nowrap transition-all ${
                    selectedMetric === category.id
                      ? 'bg-indigo-600 text-white shadow-lg'
                      : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span>{category.label}</span>
                </button>
              )
            })}
          </div>
        </div>

        {/* Overview Tab */}
        {selectedMetric === 'overview' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <MetricCard title="Просмотры" value={analyticsData.overview.totalViews.toLocaleString()} change={analyticsData.overview.viewsChange} icon={EyeIcon} color="from-blue-500 to-indigo-600" />
              <MetricCard title="Лайки" value={analyticsData.overview.totalLikes.toLocaleString()} change={analyticsData.overview.likesChange} icon={HeartIcon} color="from-red-500 to-pink-600" />
              <MetricCard title="Комментарии" value={analyticsData.overview.totalComments.toLocaleString()} change={analyticsData.overview.commentsChange} icon={ChatBubbleLeftIcon} color="from-green-500 to-emerald-600" />
              <MetricCard title="Поделились" value={analyticsData.overview.totalShares.toLocaleString()} change={analyticsData.overview.sharesChange} icon={ShareIcon} color="from-purple-500 to-pink-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <PresentationChartLineIcon className="w-5 h-5 text-indigo-600" />
                  Динамика просмотров
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <AreaChart data={analyticsData.timeSeriesData.views}>
                    <defs>
                      <linearGradient id="colorViews" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#8B5CF6" stopOpacity={0.3}/>
                        <stop offset="95%" stopColor="#8B5CF6" stopOpacity={0}/>
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                    <Area type="monotone" dataKey="value" stroke="#8B5CF6" strokeWidth={2} fillOpacity={1} fill="url(#colorViews)" />
                  </AreaChart>
                </ResponsiveContainer>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <CursorArrowRaysIcon className="w-5 h-5 text-indigo-600" />
                  Вовлеченность
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <LineChart data={analyticsData.timeSeriesData.engagement}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="date" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                    <Legend />
                    <Line type="monotone" dataKey="likes" stroke="#EF4444" strokeWidth={2} name="Лайки" />
                    <Line type="monotone" dataKey="comments" stroke="#10B981" strokeWidth={2} name="Комментарии" />
                    <Line type="monotone" dataKey="shares" stroke="#8B5CF6" strokeWidth={2} name="Репосты" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <TrophyIcon className="w-5 h-5 text-yellow-600" />
                  Топ контента
                </h3>
                <div className="space-y-3">
                  {analyticsData.topContent.map((item, index) => (
                    <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                      <div className={`flex-shrink-0 w-8 h-8 rounded-lg flex items-center justify-center font-bold ${
                        index === 0 ? 'bg-yellow-100 text-yellow-700' : index === 1 ? 'bg-gray-200 text-gray-700' : index === 2 ? 'bg-orange-100 text-orange-700' : 'bg-indigo-100 text-indigo-700'
                      }`}>
                        {index + 1}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold text-gray-900 dark:text-white truncate">{item.title}</span>
                          <span className={`px-2 py-0.5 rounded text-xs font-medium ${
                            item.type === 'project' ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' : 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                          }`}>
                            {item.type === 'project' ? 'Проект' : 'Идея'}
                          </span>
                        </div>
                        <div className="flex items-center gap-4 text-xs text-gray-600 dark:text-gray-400">
                          <span className="flex items-center gap-1"><EyeIcon className="w-3 h-3" />{item.views.toLocaleString()}</span>
                          <span className="flex items-center gap-1"><HeartIcon className="w-3 h-3" />{item.likes}</span>
                          <span className="flex items-center gap-1"><ChatBubbleLeftIcon className="w-3 h-3" />{item.comments}</span>
                        </div>
                      </div>
                      <div className="flex-shrink-0">
                        <div className="flex items-center gap-1 text-sm font-semibold text-green-600">
                          <ArrowTrendingUpIcon className="w-4 h-4" />
                          {item.engagement}%
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <ChartBarIcon className="w-5 h-5 text-indigo-600" />
                  Распределение по категориям
                </h3>
                <ResponsiveContainer width="100%" height={300}>
                  <PieChart>
                    <Pie
                      data={analyticsData.categoryDistribution}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                      outerRadius={100}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {analyticsData.categoryDistribution.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="mt-4 grid grid-cols-2 gap-2">
                  {analyticsData.categoryDistribution.map((category) => (
                    <div key={category.name} className="flex items-center gap-2">
                      <div className="w-3 h-3 rounded-full" style={{ backgroundColor: category.color }}></div>
                      <span className="text-sm text-gray-600 dark:text-gray-400">{category.name}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <ClockIcon className="w-5 h-5 text-indigo-600" />
                Последняя активность
              </h3>
              <div className="space-y-3">
                {analyticsData.recentActivity.map((activity) => {
                  const Icon = activity.icon
                  return (
                    <div key={activity.id} className="flex items-start gap-4 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                      <div className={`flex-shrink-0 w-10 h-10 rounded-lg bg-gray-100 dark:bg-gray-600 flex items-center justify-center ${activity.color}`}>
                        <Icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 dark:text-white">
                          <span className="font-semibold">{activity.user}</span>
                          {' '}{activity.action}{' '}
                          <span className="font-semibold">{activity.target}</span>
                        </p>
                        <p className="text-xs text-gray-600 dark:text-gray-400 mt-1">
                          {formatTimeAgo(activity.timestamp)}
                        </p>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}

        {/* Projects Tab */}
        {selectedMetric === 'projects' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Всего проектов" value={analyticsData.projects.total} icon={RocketLaunchIcon} color="from-blue-500 to-indigo-600" />
              <StatCard title="Активные" value={analyticsData.projects.active} icon={BoltIcon} color="from-green-500 to-emerald-600" />
              <StatCard title="Завершенные" value={analyticsData.projects.completed} icon={CheckCircleIcon} color="from-purple-500 to-pink-600" />
              <StatCard title="Успешность" value={`${analyticsData.projects.successRate}%`} icon={TrophyIcon} color="from-yellow-500 to-orange-600" />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Динамика проектов</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={analyticsData.timeSeriesData.projects}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="month" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                  <Legend />
                  <Bar dataKey="created" fill="#3B82F6" name="Созданные" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="completed" fill="#10B981" name="Завершенные" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="active" fill="#8B5CF6" name="Активные" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Команда</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Всего участников</div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.projects.totalTeamMembers}</div>
                    </div>
                    <UsersIcon className="w-12 h-12 text-indigo-600 dark:text-indigo-400" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-purple-50 dark:bg-purple-900/20 rounded-lg">
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Средний размер команды</div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.projects.avgTeamSize}</div>
                    </div>
                    <UserGroupIcon className="w-12 h-12 text-purple-600 dark:text-purple-400" />
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Эффективность</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between p-4 bg-green-50 dark:bg-green-900/20 rounded-lg">
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Среднее время завершения</div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.projects.avgCompletionTime} дней</div>
                    </div>
                    <ClockIcon className="w-12 h-12 text-green-600 dark:text-green-400" />
                  </div>
                  <div className="flex items-center justify-between p-4 bg-orange-50 dark:bg-orange-900/20 rounded-lg">
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-1">Процент успеха</div>
                      <div className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.projects.successRate}%</div>
                    </div>
                    <TrophyIcon className="w-12 h-12 text-orange-600 dark:text-orange-400" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Ideas Tab */}
        {selectedMetric === 'ideas' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Всего идей" value={analyticsData.ideas.total} icon={LightBulbIcon} color="from-yellow-500 to-orange-600" />
              <StatCard title="Принятые" value={analyticsData.ideas.accepted} icon={CheckCircleIcon} color="from-green-500 to-emerald-600" />
              <StatCard title="На рассмотрении" value={analyticsData.ideas.inReview} icon={ClockIcon} color="from-blue-500 to-indigo-600" />
              <StatCard title="Конверсия" value={`${analyticsData.ideas.conversionRate}%`} icon={ArrowTrendingUpIcon} color="from-purple-500 to-pink-600" />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Статус идей</h3>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="p-6 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl text-white">
                  <div className="flex items-center justify-between mb-2">
                    <CheckCircleIcon className="w-8 h-8" />
                    <span className="text-3xl font-bold">{analyticsData.ideas.accepted}</span>
                  </div>
                  <div className="text-sm opacity-90">Принятые идеи</div>
                  <div className="mt-2 text-xs opacity-75">
                    {((analyticsData.ideas.accepted / analyticsData.ideas.total) * 100).toFixed(1)}% от общего числа
                  </div>
                </div>

                <div className="p-6 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl text-white">
                  <div className="flex items-center justify-between mb-2">
                    <ClockIcon className="w-8 h-8" />
                    <span className="text-3xl font-bold">{analyticsData.ideas.inReview}</span>
                  </div>
                  <div className="text-sm opacity-90">На рассмотрении</div>
                  <div className="mt-2 text-xs opacity-75">
                    {((analyticsData.ideas.inReview / analyticsData.ideas.total) * 100).toFixed(1)}% от общего числа
                  </div>
                </div>

                <div className="p-6 bg-gradient-to-br from-red-500 to-pink-600 rounded-xl text-white">
                  <div className="flex items-center justify-between mb-2">
                    <XCircleIcon className="w-8 h-8" />
                    <span className="text-3xl font-bold">{analyticsData.ideas.rejected}</span>
                  </div>
                  <div className="text-sm opacity-90">Отклоненные</div>
                  <div className="mt-2 text-xs opacity-75">
                    {((analyticsData.ideas.rejected / analyticsData.ideas.total) * 100).toFixed(1)}% от общего числа
                  </div>
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Средняя вовлеченность</h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Голосов на идею</span>
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.ideas.avgVotes}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-indigo-600 h-2 rounded-full" style={{ width: '78%' }}></div>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Комментариев на идею</span>
                    <span className="text-2xl font-bold text-gray-900 dark:text-white">{analyticsData.ideas.avgComments}</span>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div className="bg-green-600 h-2 rounded-full" style={{ width: '65%' }}></div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Топ категория</h3>
                <div className="text-center py-8">
                  <div className="inline-flex items-center justify-center w-20 h-20 bg-gradient-to-br from-purple-500 to-pink-600 rounded-full mb-4">
                    <TrophyIconSolid className="w-10 h-10 text-white" />
                  </div>
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-2">{analyticsData.ideas.topCategory}</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Самая популярная категория идей</div>
                  <div className="mt-4 inline-flex items-center gap-2 px-4 py-2 bg-purple-100 dark:bg-purple-900/30 text-purple-700 dark:text-purple-300 rounded-lg">
                    <FireIconSolid className="w-5 h-5" />
                    <span className="font-semibold">Trending</span>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Teams Tab */}
        {selectedMetric === 'teams' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Всего команд" value={analyticsData.teams.total} icon={UserGroupIcon} color="from-indigo-500 to-purple-600" />
              <StatCard title="Активные команды" value={analyticsData.teams.activeTeams} icon={BoltIcon} color="from-green-500 to-emerald-600" />
              <StatCard title="Участников" value={analyticsData.teams.totalMembers} icon={UsersIcon} color="from-blue-500 to-indigo-600" />
              <StatCard title="Средний размер" value={analyticsData.teams.avgSize} icon={ChartBarIcon} color="from-purple-500 to-pink-600" />
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">Производительность команд</h3>
              <ResponsiveContainer width="100%" height={350}>
                <BarChart data={[
                  { name: 'InnovateLab', projects: 12, completed: 9 },
                  { name: 'CodeCrafters', projects: 10, completed: 8 },
                  { name: 'DesignMinds', projects: 8, completed: 7 },
                  { name: 'GrowthHackers', projects: 6, completed: 5 },
                  { name: 'StartupBoost', projects: 7, completed: 5 }
                ]}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                  <XAxis dataKey="name" stroke="#9CA3AF" />
                  <YAxis stroke="#9CA3AF" />
                  <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                  <Legend />
                  <Bar dataKey="projects" fill="#8B5CF6" name="Проекты" radius={[8, 8, 0, 0]} />
                  <Bar dataKey="completed" fill="#10B981" name="Завершено" radius={[8, 8, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="bg-gradient-to-br from-yellow-500 to-orange-600 rounded-xl shadow-md p-8 text-white">
              <div className="flex items-center gap-4 mb-6">
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <TrophyIconSolid className="w-10 h-10" />
                </div>
                <div>
                  <div className="text-sm opacity-90 mb-1">Лучшая команда месяца</div>
                  <div className="text-3xl font-bold">{analyticsData.teams.topPerformingTeam}</div>
                </div>
              </div>
              <div className="grid grid-cols-3 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-2xl font-bold mb-1">{analyticsData.teams.avgProjectsPerTeam}</div>
                  <div className="text-sm opacity-90">Проектов</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-2xl font-bold mb-1">95%</div>
                  <div className="text-sm opacity-90">Успешность</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-2xl font-bold mb-1">4.9</div>
                  <div className="text-sm opacity-90">Рейтинг</div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Engagement Tab */}
        {selectedMetric === 'engagement' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Средняя сессия" value={`${Math.floor(analyticsData.engagement.avgSessionDuration / 60)}m ${analyticsData.engagement.avgSessionDuration % 60}s`} icon={ClockIcon} color="from-blue-500 to-indigo-600" />
              <StatCard title="Bounce Rate" value={`${analyticsData.engagement.bounceRate}%`} icon={ArrowPathIcon} color="from-red-500 to-pink-600" />
              <StatCard title="Return Rate" value={`${analyticsData.engagement.returnRate}%`} icon={ArrowTrendingUpIcon} color="from-green-500 to-emerald-600" />
              <StatCard title="Взаимодействий" value={analyticsData.engagement.avgInteractionsPerVisit} icon={CursorArrowRaysIcon} color="from-purple-500 to-pink-600" />
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Пиковая активность</h3>
                <div className="space-y-6">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Самый активный день</span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">{analyticsData.engagement.mostActiveDay}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div className="bg-gradient-to-r from-indigo-600 to-purple-600 h-3 rounded-full" style={{ width: '85%' }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Пиковое время</span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">{analyticsData.engagement.peakHour}</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div className="bg-gradient-to-r from-green-600 to-emerald-600 h-3 rounded-full" style={{ width: '92%' }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Метрики удержания</h3>
                <ResponsiveContainer width="100%" height={200}>
                  <PieChart>
                    <Pie
                      data={[
                        { name: 'Вернулись', value: analyticsData.engagement.returnRate, color: '#10B981' },
                        { name: 'Новые', value: 100 - analyticsData.engagement.returnRate, color: '#6B7280' }
                      ]}
                      cx="50%"
                      cy="50%"
                      innerRadius={60}
                      outerRadius={80}
                      paddingAngle={5}
                      dataKey="value"
                    >
                      {[
                        { name: 'Вернулись', value: analyticsData.engagement.returnRate, color: '#10B981' },
                        { name: 'Новые', value: 100 - analyticsData.engagement.returnRate, color: '#6B7280' }
                      ].map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                  </PieChart>
                </ResponsiveContainer>
                <div className="text-center">
                  <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">{analyticsData.engagement.returnRate}%</div>
                  <div className="text-sm text-gray-600 dark:text-gray-400">Пользователи возвращаются</div>
                </div>
              </div>
            </div>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Тепловая карта активности</h3>
              <div className="grid grid-cols-7 gap-2">
                {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, dayIndex) => (
                  <div key={day}>
                    <div className="text-xs text-center text-gray-600 dark:text-gray-400 mb-2 font-medium">{day}</div>
                    <div className="space-y-1">
                      {[0, 1, 2, 3, 4, 5].map((hour) => {
                        const intensity = Math.random()
                        return (
                          <div
                            key={`${day}-${hour}`}
                            className="h-8 rounded transition-colors cursor-pointer hover:ring-2 hover:ring-indigo-500"
                            style={{ backgroundColor: `rgba(139, 92, 246, ${intensity})` }}
                            title={`${day} ${hour * 4}:00 - активность ${Math.floor(intensity * 100)}%`}
                          ></div>
                        )
                      })}
                    </div>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-center gap-4 mt-6">
                <span className="text-sm text-gray-600 dark:text-gray-400">Низкая</span>
                <div className="flex gap-1">
                  {[0.2, 0.4, 0.6, 0.8, 1].map((opacity, index) => (
                    <div key={index} className="w-8 h-4 rounded" style={{ backgroundColor: `rgba(139, 92, 246, ${opacity})` }}></div>
                  ))}
                </div>
                <span className="text-sm text-gray-600 dark:text-gray-400">Высокая</span>
              </div>
            </div>
          </div>
        )}

        {/* Performance Tab */}
        {selectedMetric === 'performance' && (
          <div className="space-y-8">
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
              <StatCard title="Page Load Time" value={`${analyticsData.performance.pageLoadTime}s`} icon={BoltIcon} color="from-green-500 to-emerald-600" />
              <StatCard title="API Response" value={`${analyticsData.performance.apiResponseTime}ms`} icon={ArrowPathIcon} color="from-blue-500 to-indigo-600" />
              <StatCard title="Error Rate" value={`${analyticsData.performance.errorRate}%`} icon={ShieldCheckIcon} color="from-yellow-500 to-orange-600" />
              <StatCard title="Uptime" value={`${analyticsData.performance.uptime}%`} icon={CheckCircleIcon} color="from-purple-500 to-pink-600" />
            </div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Производительность системы</h3>
                <div className="space-y-4">
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Cache Hit Rate</span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">{analyticsData.performance.cacheHitRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div className="bg-gradient-to-r from-green-600 to-emerald-600 h-3 rounded-full" style={{ width: `${analyticsData.performance.cacheHitRate}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Uptime</span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">{analyticsData.performance.uptime}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div className="bg-gradient-to-r from-purple-600 to-pink-600 h-3 rounded-full" style={{ width: `${analyticsData.performance.uptime}%` }}></div>
                    </div>
                  </div>
                  <div>
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-sm text-gray-600 dark:text-gray-400">Error Rate</span>
                      <span className="text-lg font-bold text-gray-900 dark:text-white">{analyticsData.performance.errorRate}%</span>
                    </div>
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div className="bg-gradient-to-r from-red-600 to-orange-600 h-3 rounded-full" style={{ width: `${analyticsData.performance.errorRate * 10}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>

              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-6">Время отклика</h3>
                <ResponsiveContainer width="100%" height={250}>
                  <LineChart data={[
                    { time: '00:00', response: 220 },
                    { time: '04:00', response: 190 },
                    { time: '08:00', response: 280 },
                    { time: '12:00', response: 310 },
                    { time: '16:00', response: 290 },
                    { time: '20:00', response: 240 }
                  ]}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#374151" opacity={0.1} />
                    <XAxis dataKey="time" stroke="#9CA3AF" />
                    <YAxis stroke="#9CA3AF" />
                    <Tooltip contentStyle={{ backgroundColor: '#1F2937', border: 'none', borderRadius: '0.5rem', color: '#F3F4F6' }} />
                    <Line type="monotone" dataKey="response" stroke="#3B82F6" strokeWidth={2} name="Response Time (ms)" />
                  </LineChart>
                </ResponsiveContainer>
              </div>
            </div>

            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-md p-8 text-white">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="text-2xl font-bold mb-2">Отличная производительность!</h3>
                  <p className="text-white/90">Все показатели в пределах нормы</p>
                </div>
                <div className="w-16 h-16 bg-white/20 backdrop-blur-sm rounded-xl flex items-center justify-center">
                  <CheckCircleIcon className="w-10 h-10" />
                </div>
              </div>
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-sm opacity-90 mb-1">Avg Load Time</div>
                  <div className="text-2xl font-bold">{analyticsData.performance.pageLoadTime}s</div>
                  <div className="text-xs opacity-75 mt-1">Отлично</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-sm opacity-90 mb-1">API Response</div>
                  <div className="text-2xl font-bold">{analyticsData.performance.apiResponseTime}ms</div>
                  <div className="text-xs opacity-75 mt-1">Быстро</div>
                </div>
                <div className="bg-white/10 backdrop-blur-sm rounded-lg p-4">
                  <div className="text-sm opacity-90 mb-1">Uptime</div>
                  <div className="text-2xl font-bold">{analyticsData.performance.uptime}%</div>
                  <div className="text-xs opacity-75 mt-1">Стабильно</div>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </div>
  )
}

// MetricCard Component
function MetricCard({ title, value, change, icon: Icon, color }) {
  const isPositive = change >= 0
  return (
    <div className={`bg-gradient-to-br ${color} rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform`}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
          <Icon className="w-6 h-6" />
        </div>
        <div className={`flex items-center gap-1 text-sm font-semibold ${isPositive ? 'text-white' : 'text-white/80'}`}>
          {isPositive ? <ArrowTrendingUpIcon className="w-4 h-4" /> : <ArrowTrendingDownIcon className="w-4 h-4" />}
          <span>{Math.abs(change)}%</span>
        </div>
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-sm opacity-90">{title}</div>
    </div>
  )
}

// StatCard Component
function StatCard({ title, value, icon: Icon, color }) {
  return (
    <div className={`bg-gradient-to-br ${color} rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform`}>
      <div className="flex items-center justify-between mb-4">
        <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
          <Icon className="w-6 h-6" />
        </div>
      </div>
      <div className="text-3xl font-bold mb-1">{value}</div>
      <div className="text-sm opacity-90">{title}</div>
    </div>
  )
}