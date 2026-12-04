import { useState, useEffect } from 'react'
// removed router/auth/notification dependencies
import {
  SparklesIcon,
  LightBulbIcon,
  RocketLaunchIcon,
  ChartBarIcon,
  UserGroupIcon,
  PlusIcon,
  ArrowTrendingUpIcon,
  ClockIcon,
  FireIcon,
  EyeIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  CalendarIcon,
  CheckCircleIcon,
  ArrowRightIcon,
  TrophyIcon,
  BoltIcon
} from '@heroicons/react/24/outline'
import {
  HeartIcon as HeartIconSolid,
  StarIcon as StarIconSolid
} from '@heroicons/react/24/solid'

export default function Dashboard() {
const user = {
  name: 'Александр'
}
  const [stats, setStats] = useState({
    totalIdeas: 0,
    activeProjects: 0,
    completedTasks: 0,
    teamMembers: 0
  })
  const [recentIdeas, setRecentIdeas] = useState([])
  const [recentActivities, setRecentActivities] = useState([])
  const [trendingIdeas, setTrendingIdeas] = useState([])
const [loading, setLoading] = useState(false)

  // Fetch dashboard data
  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        // setLoading(true)
        
        // Mock data - replace with actual API calls
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        setStats({
          totalIdeas: 24,
          activeProjects: 5,
          completedTasks: 47,
          teamMembers: 12
        })

        setRecentIdeas([
          {
            id: 1,
            title: 'AI-powered task manager',
            description: 'Автоматическое управление задачами с помощью ИИ',
            category: 'Productivity',
            status: 'В разработке',
            likes: 15,
            comments: 8,
            views: 234,
            createdAt: '2024-01-15T10:00:00Z',
            isLiked: true
          },
          {
            id: 2,
            title: 'Eco-friendly delivery service',
            description: 'Служба доставки с минимальным углеродным следом',
            category: 'Sustainability',
            status: 'Планирование',
            likes: 23,
            comments: 12,
            views: 456,
            createdAt: '2024-01-14T15:30:00Z',
            isLiked: false
          },
          {
            id: 3,
            title: 'Virtual reality fitness app',
            description: 'VR приложение для домашних тренировок',
            category: 'Health & Fitness',
            status: 'Исследование',
            likes: 31,
            comments: 19,
            views: 678,
            createdAt: '2024-01-13T09:15:00Z',
            isLiked: true
          }
        ])

        setRecentActivities([
          {
            id: 1,
            type: 'idea',
            message: 'создал новую идею "Smart Home Automation"',
            user: 'Вы',
            timestamp: '5 минут назад',
            icon: LightBulbIcon,
            color: 'text-yellow-500 bg-yellow-100 dark:bg-yellow-900'
          },
          {
            id: 2,
            type: 'comment',
            message: 'прокомментировал "AI-powered task manager"',
            user: 'Иван Петров',
            timestamp: '15 минут назад',
            icon: ChatBubbleLeftIcon,
            color: 'text-blue-500 bg-blue-100 dark:bg-blue-900'
          },
          {
            id: 3,
            type: 'task',
            message: 'завершил задачу "Дизайн интерфейса"',
            user: 'Вы',
            timestamp: '1 час назад',
            icon: CheckCircleIcon,
            color: 'text-green-500 bg-green-100 dark:bg-green-900'
          },
          {
            id: 4,
            type: 'project',
            message: 'запустил проект "Mobile App Development"',
            user: 'Мария Сидорова',
            timestamp: '2 часа назад',
            icon: RocketLaunchIcon,
            color: 'text-purple-500 bg-purple-100 dark:bg-purple-900'
          },
          {
            id: 5,
            type: 'team',
            message: 'присоединился к команде',
            user: 'Алексей Иванов',
            timestamp: '3 часа назад',
            icon: UserGroupIcon,
            color: 'text-indigo-500 bg-indigo-100 dark:bg-indigo-900'
          }
        ])

        setTrendingIdeas([
          {
            id: 1,
            title: 'Blockchain voting system',
            author: 'Дмитрий К.',
            likes: 156,
            trending: true
          },
          {
            id: 2,
            title: 'AI code reviewer',
            author: 'Анна М.',
            likes: 142,
            trending: true
          },
          {
            id: 3,
            title: 'Smart parking solution',
            author: 'Сергей Л.',
            likes: 128,
            trending: true
          }
        ])

      } catch (error) {
        console.error('Error fetching dashboard data:', error)
alert('Ошибка загрузки данных')
      } finally {
        setLoading(false)
      }
    }

    fetchDashboardData()
  },)

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays === 0) return 'Сегодня'
    if (diffDays === 1) return 'Вчера'
    if (diffDays < 7) return `${diffDays} дней назад`
    
    return date.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'short',
      year: 'numeric'
    })
  }

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'В разработке':
        return 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      case 'Планирование':
        return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
      case 'Исследование':
        return 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
      case 'Завершено':
        return 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      default:
        return 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
    }
  }

  // Toggle like
  const handleLike = (ideaId) => {
    setRecentIdeas(prevIdeas =>
      prevIdeas.map(idea =>
        idea.id === ideaId
          ? {
              ...idea,
              isLiked: !idea.isLiked,
              likes: idea.isLiked ? idea.likes - 1 : idea.likes + 1
            }
          : idea
      )
    )
  }

  // if (loading) {
  //   return (
  //     <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
  //       <div className="text-center">
  //         <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
  //         <p className="text-gray-600 dark:text-gray-400">Загрузка дашборда...</p>
  //       </div>
  //     </div>
  //   )
  // }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                Добро пожаловать, {user?.name?.split(' ')[0] || 'Пользователь'}! 👋
              </h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Вот что происходит с вашими идеями сегодня
              </p>
            </div>
            <button
              to="/ideas/new"
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
            >
              <PlusIcon className="w-5 h-5" />
              Создать идею
            </button>
          </div>
        </div>
      </div>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {/* Total Ideas */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Всего идей
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.totalIdeas}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-green-600 dark:text-green-400">+12%</span>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl">
                <LightBulbIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Active Projects */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Активные проекты
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.activeProjects}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-green-600 dark:text-green-400">+8%</span>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl">
                <RocketLaunchIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Completed Tasks */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Выполнено задач
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.completedTasks}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-green-600 dark:text-green-400">+25%</span>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl">
                <CheckCircleIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>

          {/* Team Members */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-sm font-medium text-gray-600 dark:text-gray-400">
                  Участники команды
                </p>
                <p className="text-3xl font-bold text-gray-900 dark:text-white mt-2">
                  {stats.teamMembers}
                </p>
                <div className="flex items-center gap-1 mt-2">
                  <ArrowTrendingUpIcon className="w-4 h-4 text-green-500" />
                  <span className="text-sm text-green-600 dark:text-green-400">+3%</span>
                </div>
              </div>
              <div className="p-4 bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl">
                <UserGroupIcon className="w-8 h-8 text-white" />
              </div>
            </div>
          </div>
        </div>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Left Column - Recent Ideas & Activities */}
          <div className="lg:col-span-2 space-y-8">
            {/* Recent Ideas */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <div className="flex items-center justify-between">
                  <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                    <SparklesIcon className="w-6 h-6 text-indigo-600" />
                    Последние идеи
                  </h2>
                  <button
                    className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 text-sm font-medium flex items-center gap-1"
                  >
                    Все идеи
                    <ArrowRightIcon className="w-4 h-4" />
                  </button>
                </div>
              </div>

              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentIdeas.map((idea) => (
                  <div
                    key={idea.id}
                    className="p-6 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div className="flex-1">
                        <button
                          to={`/ideas/${idea.id}`}
                          className="text-lg font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
                        >
                          {idea.title}
                        </button>
                        <p className="text-gray-600 dark:text-gray-400 mt-1 text-sm">
                          {idea.description}
                        </p>
                      </div>
                      <span className={`px-3 py-1 rounded-full text-xs font-medium whitespace-nowrap ml-4 ${getStatusColor(idea.status)}`}>
                        {idea.status}
                      </span>
                    </div>

                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-500 dark:text-gray-400">
                        <span className="flex items-center gap-1">
                          <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded text-xs font-medium">
                            {idea.category}
                          </span>
                        </span>
                        <span className="flex items-center gap-1">
                          <CalendarIcon className="w-4 h-4" />
                          {formatDate(idea.createdAt)}
                        </span>
                      </div>

                      <div className="flex items-center gap-4">
                        <button
                          onClick={() => handleLike(idea.id)}
                          className="flex items-center gap-1 text-gray-500 hover:text-red-500 dark:text-gray-400 dark:hover:text-red-400 transition-colors"
                        >
                          {idea.isLiked ? (
                            <HeartIconSolid className="w-5 h-5 text-red-500" />
                          ) : (
                            <HeartIcon className="w-5 h-5" />
                          )}
                          <span className="text-sm">{idea.likes}</span>
                        </button>
                        <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                          <ChatBubbleLeftIcon className="w-5 h-5" />
                          <span className="text-sm">{idea.comments}</span>
                        </span>
                        <span className="flex items-center gap-1 text-gray-500 dark:text-gray-400">
                          <EyeIcon className="w-5 h-5" />
                          <span className="text-sm">{idea.views}</span>
                        </span>
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="p-4 bg-gray-50 dark:bg-gray-700/50 text-center">
                <button
                  className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400 font-medium text-sm"
                >
                  Посмотреть все идеи →
                </button>
              </div>
            </div>

            {/* Recent Activity */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
              <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <ClockIcon className="w-6 h-6 text-indigo-600" />
                  Последняя активность
                </h2>
              </div>

              <div className="divide-y divide-gray-200 dark:divide-gray-700">
                {recentActivities.map((activity) => (
                  <div
                    key={activity.id}
                    className="p-4 hover:bg-gray-50 dark:hover:bg-gray-700/50 transition-colors"
                  >
                    <div className="flex items-start gap-3">
                      <div className={`p-2 rounded-lg ${activity.color}`}>
                        <activity.icon className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm text-gray-900 dark:text-white">
                          <span className="font-semibold">{activity.user}</span>{' '}
                          {activity.message}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                          {activity.timestamp}
                        </p>
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Right Column - Sidebar */}
          <div className="space-y-8">
            {/* Quick Actions */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <BoltIcon className="w-5 h-5 text-yellow-500" />
                Быстрые действия
              </h3>
              <div className="space-y-3">
                <button
                  to="/ideas/new"
                  className="flex items-center gap-3 p-3 bg-gradient-to-r from-indigo-500 to-purple-600 text-white rounded-lg hover:from-indigo-600 hover:to-purple-700 transition-all shadow-md hover:shadow-lg"
                >
                  <LightBulbIcon className="w-5 h-5" />
                  <span className="font-medium">Создать новую идею</span>
                </button>
                <button
                  to="/projects/new"
                  className="flex items-center gap-3 p-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <RocketLaunchIcon className="w-5 h-5" />
                  <span className="font-medium">Запустить проект</span>
                </button>
                <button
                  to="/ai-generator"
                  className="flex items-center gap-3 p-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <SparklesIcon className="w-5 h-5" />
                  <span className="font-medium">AI генератор идей</span>
                </button>
                <button
                  to="/team/invite"
                  className="flex items-center gap-3 p-3 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
                >
                  <UserGroupIcon className="w-5 h-5" />
                  <span className="font-medium">Пригласить в команду</span>
                </button>
              </div>
            </div>

            {/* Trending Ideas */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <FireIcon className="w-5 h-5 text-orange-500" />
                Популярные идеи
              </h3>
              <div className="space-y-4">
                {trendingIdeas.map((idea, index) => (
                  <div
                    key={idea.id}
                    className="flex items-start gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors cursor-pointer"
                  >
                    <div className="flex-shrink-0">
                      <div className={`w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm ${
                        index === 0 ? 'bg-yellow-400 text-yellow-900' :
                        index === 1 ? 'bg-gray-300 text-gray-700' :
                        'bg-orange-300 text-orange-900'
                      }`}>
                        {index + 1}
                      </div>
                    </div>
                    <div className="flex-1 min-w-0">
                      <button
                        to={`/ideas/${idea.id}`}
                        className="text-sm font-semibold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400"
                      >
                        {idea.title}
                      </button>
                      <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
                        от {idea.author}
                      </p>
                      <div className="flex items-center gap-2 mt-2">
                        <div className="flex items-center gap-1 text-xs text-gray-500 dark:text-gray-400">
                          <HeartIconSolid className="w-4 h-4 text-red-500" />
                          {idea.likes}
                        </div>
                        {idea.trending && (
                          <span className="flex items-center gap-1 text-xs text-orange-600 dark:text-orange-400">
                            <FireIcon className="w-4 h-4" />
                            Trending
                          </span>
                        )}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Achievement Progress */}
            <div className="bg-gradient-to-br from-indigo-500 to-purple-600 rounded-xl shadow-md p-6 text-white">
              <h3 className="text-lg font-bold mb-4 flex items-center gap-2">
                <TrophyIcon className="w-5 h-5" />
                Ваши достижения
              </h3>
              <div className="space-y-4">
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Новатор</span>
                    <span className="text-sm">24/50 идей</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div
                      className="bg-white rounded-full h-2 transition-all duration-500"
                      style={{ width: '48%' }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Мастер проектов</span>
                    <span className="text-sm">5/10 проектов</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div
                      className="bg-white rounded-full h-2 transition-all duration-500"
                      style={{ width: '50%' }}
                    />
                  </div>
                </div>
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-sm font-medium">Командный игрок</span>
                    <span className="text-sm">12/20 коллабораций</span>
                  </div>
                  <div className="w-full bg-white/20 rounded-full h-2">
                    <div
                      className="bg-white rounded-full h-2 transition-all duration-500"
                      style={{ width: '60%' }}
                    />
                  </div>
                </div>
              </div>
              <button
                to="/achievements"
                className="mt-4 block text-center py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium"
              >
                Все достижения →
              </button>
            </div>

            {/* Weekly Goal */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <ChartBarIcon className="w-5 h-5 text-green-500" />
                Цель недели
              </h3>
              <div className="text-center">
                <div className="relative inline-flex items-center justify-center w-32 h-32 mb-4">
                  <svg className="w-32 h-32 transform -rotate-90">
                    <circle
                      className="text-gray-200 dark:text-gray-700"
                      strokeWidth="8"
                      stroke="currentColor"
                      fill="transparent"
                      r="56"
                      cx="64"
                      cy="64"
                    />
                    <circle
                      className="text-green-500 transition-all duration-1000"
                      strokeWidth="8"
                      strokeDasharray={2 * Math.PI * 56}
                      strokeDashoffset={2 * Math.PI * 56 * (1 - 0.7)}
                      strokeLinecap="round"
                      stroke="currentColor"
                      fill="transparent"
                      r="56"
                      cx="64"
                      cy="64"
                    />
                  </svg>
                  <span className="absolute text-2xl font-bold text-gray-900 dark:text-white">
                    70%
                  </span>
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  7 из 10 задач выполнено
                </p>
                <p className="text-xs text-gray-500 dark:text-gray-500">
                  Осталось 3 дня до конца недели
                </p>
              </div>
            </div>

            {/* Tips & Recommendations */}
            <div className="bg-gradient-to-br from-yellow-400 to-orange-500 rounded-xl shadow-md p-6 text-white">
              <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                <SparklesIcon className="w-5 h-5" />
                Совет дня
              </h3>
              <p className="text-sm mb-4 leading-relaxed">
                Используйте AI-генератор для получения новых идей на основе ваших интересов. 
                Это поможет расширить горизонты!
              </p>
              <button
                to="/ai-generator"
                className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium"
              >
                Попробовать сейчас
                <ArrowRightIcon className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>

        {/* Bottom Section - Charts or Additional Info */}
        <div className="mt-8 grid grid-cols-1 lg:grid-cols-2 gap-8">
          {/* Productivity Chart */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-indigo-600" />
              Активность за неделю
            </h3>
            <div className="space-y-3">
              {['Пн', 'Вт', 'Ср', 'Чт', 'Пт', 'Сб', 'Вс'].map((day, index) => {
                const activities = [8, 12, 15, 10, 18, 5, 3]
                const maxActivity = Math.max(...activities)
                const percentage = (activities[index] / maxActivity) * 100

                return (
                  <div key={day} className="flex items-center gap-3">
                    <span className="text-sm font-medium text-gray-600 dark:text-gray-400 w-8">
                      {day}
                    </span>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-4 overflow-hidden">
                      <div
                        className="bg-gradient-to-r from-indigo-500 to-purple-600 h-4 rounded-full transition-all duration-500 flex items-center justify-end pr-2"
                        style={{ width: `${percentage}%` }}
                      >
                        {percentage > 30 && (
                          <span className="text-xs text-white font-medium">
                            {activities[index]}
                          </span>
                        )}
                      </div>
                    </div>
                    {percentage <= 30 && (
                      <span className="text-xs text-gray-500 dark:text-gray-400 w-8">
                        {activities[index]}
                      </span>
                    )}
                  </div>
                )
              })}
            </div>
            <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between text-sm">
                <span className="text-gray-600 dark:text-gray-400">
                  Всего действий за неделю:
                </span>
                <span className="font-bold text-gray-900 dark:text-white">
                  71
                </span>
              </div>
            </div>
          </div>

          {/* Categories Distribution */}
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
            <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
              <ChartBarIcon className="w-5 h-5 text-purple-600" />
              Распределение по категориям
            </h3>
            <div className="space-y-4">
              {[
                { name: 'Technology', count: 12, color: 'bg-blue-500', percentage: 50 },
                { name: 'Business', count: 6, color: 'bg-green-500', percentage: 25 },
                { name: 'Health', count: 4, color: 'bg-red-500', percentage: 16.7 },
                { name: 'Education', count: 2, color: 'bg-yellow-500', percentage: 8.3 }
              ].map((category) => (
                <div key={category.name}>
                  <div className="flex items-center justify-between mb-2">
                    <div className="flex items-center gap-2">
                      <div className={`w-3 h-3 rounded-full ${category.color}`} />
                      <span className="text-sm font-medium text-gray-900 dark:text-white">
                        {category.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {category.count} идей
                      </span>
                      <span className="text-sm font-semibold text-gray-900 dark:text-white">
                        {category.percentage.toFixed(1)}%
                      </span>
                    </div>
                  </div>
                  <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                    <div
                      className={`${category.color} h-2 rounded-full transition-all duration-500`}
                      style={{ width: `${category.percentage}%` }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-6 p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg">
              <p className="text-sm text-indigo-900 dark:text-indigo-200">
                <strong>Совет:</strong> Попробуйте диверсифицировать ваши идеи в разных категориях 
                для более широкого охвата возможностей!
              </p>
            </div>
          </div>
        </div>

        {/* Call to Action Banner */}
        <div className="mt-8 bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 rounded-xl shadow-lg overflow-hidden">
          <div className="px-8 py-12 text-center text-white">
            <SparklesIcon className="w-16 h-16 mx-auto mb-4 animate-pulse" />
            <h2 className="text-3xl font-bold mb-4">
              Готовы реализовать следующую большую идею?
            </h2>
            <p className="text-lg mb-6 text-white/90 max-w-2xl mx-auto">
              Используйте наш AI-генератор для создания уникальных идей или начните новый проект прямо сейчас
            </p>
            <div className="flex items-center justify-center gap-4 flex-wrap">
              <button
                to="/ai-generator"
                className="px-8 py-3 bg-white text-indigo-600 rounded-lg font-semibold hover:bg-gray-100 transition-colors shadow-lg hover:shadow-xl"
              >
                Сгенерировать идею
              </button>
              <button
                to="/ideas/new"
                className="px-8 py-3 bg-white/20 backdrop-blur-sm text-white rounded-lg font-semibold hover:bg-white/30 transition-colors border-2 border-white/50"
              >
                Создать вручную
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}