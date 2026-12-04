import React, { useState, useEffect } from 'react'
const Link = ({ children, to, className }) => (
  <a href={to} className={className}>
    {children}
  </a>
)

const useAuth = () => ({
  user: {
    name: 'Demo User'
  }
})

const useNotification = () => ({
  showNotification: (message) => {
    alert(message)
  }
})
// import { Link } from 'react-router-dom'
// import { useAuth } from '../contexts/AuthContext'
// import { useNotification } from '../contexts/NotificationContext'
// import {
//   RocketLaunchIcon,
//   PlusIcon,
//   MagnifyingGlassIcon,
//   FunnelIcon,
//   Squares2X2Icon,
//   ListBulletIcon,
//   ChartBarIcon,
//   CalendarIcon,
//   UserGroupIcon,
//   CheckCircleIcon,
//   ClockIcon,
//   ExclamationTriangleIcon,
//   EllipsisVerticalIcon,
//   PencilIcon,
//   TrashIcon,
//   ArchiveBoxIcon,
//   ShareIcon,
//   StarIcon,
//   ArrowTrendingUpIcon,
//   ArrowPathIcon,
//   XMarkIcon
// } from '@heroicons/react/24/outline'
// import {
//   StarIcon as StarIconSolid,
//   HeartIcon as HeartIconSolid
// } from '@heroicons/react/24/solid'
const Icon = ({ className = '' }) => (
  <span className={className}>•</span>
)

const RocketLaunchIcon = Icon
const PlusIcon = Icon
const MagnifyingGlassIcon = Icon
const FunnelIcon = Icon
const Squares2X2Icon = Icon
const ListBulletIcon = Icon
const ChartBarIcon = Icon
const CalendarIcon = Icon
const UserGroupIcon = Icon
const CheckCircleIcon = Icon
const ClockIcon = Icon
const ExclamationTriangleIcon = Icon
const EllipsisVerticalIcon = Icon
const PencilIcon = Icon
const TrashIcon = Icon
const ArchiveBoxIcon = Icon
const ShareIcon = Icon
const StarIcon = Icon
const ArrowTrendingUpIcon = Icon
const ArrowPathIcon = Icon
const XMarkIcon = Icon
const StarIconSolid = Icon
const HeartIconSolid = Icon

export default function Projects() {
  const { user } = useAuth()
  const { showNotification } = useNotification()

  const [projects, setProjects] = useState([])
  const [filteredProjects, setFilteredProjects] = useState([])
  const [loading, setLoading] = useState(false)
  const [viewMode, setViewMode] = useState('grid') // 'grid' or 'list'
  const [searchQuery, setSearchQuery] = useState('')
  const [filterStatus, setFilterStatus] = useState('all')
  const [sortBy, setSortBy] = useState('recent')
  const [showFilters, setShowFilters] = useState(false)
  const [selectedProject, setSelectedProject] = useState(null)
  const [showMenu, setShowMenu] = useState(null)

  // Fetch projects
  useEffect(() => {
    const fetchProjects = async () => {
      try {
        setLoading(true)
        
        // Mock data - replace with actual API call
        //await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockProjects = [
          {
            id: 1,
            title: 'AI Task Manager',
            description: 'Интеллектуальный менеджер задач с автоматическим приоритизированием',
            status: 'active',
            progress: 65,
            category: 'Productivity',
            team: [
              { id: 1, name: 'Иван И.', avatar: '👨‍💼' },
              { id: 2, name: 'Мария С.', avatar: '👩‍💻' },
              { id: 3, name: 'Алексей П.', avatar: '👨‍🔬' }
            ],
            tasks: { total: 24, completed: 16 },
            deadline: '2024-03-15',
            createdAt: '2024-01-10',
            isFavorite: true,
            budget: 50000,
            tags: ['AI', 'Productivity', 'SaaS']
          },
          {
            id: 2,
            title: 'Eco Delivery Platform',
            description: 'Платформа доставки с минимальным углеродным следом',
            status: 'planning',
            progress: 25,
            category: 'Sustainability',
            team: [
              { id: 4, name: 'Ольга К.', avatar: '👩‍🎨' },
              { id: 5, name: 'Дмитрий Л.', avatar: '👨‍💼' }
            ],
            tasks: { total: 15, completed: 4 },
            deadline: '2024-04-20',
            createdAt: '2024-01-18',
            isFavorite: false,
            budget: 75000,
            tags: ['Eco', 'Logistics', 'Mobile']
          },
          {
            id: 3,
            title: 'VR Fitness App',
            description: 'Приложение для фитнеса в виртуальной реальности',
            status: 'active',
            progress: 80,
            category: 'Health & Fitness',
            team: [
              { id: 6, name: 'Сергей В.', avatar: '👨‍💻' },
              { id: 7, name: 'Анна М.', avatar: '👩‍⚕️' },
              { id: 8, name: 'Павел Р.', avatar: '👨‍🎨' },
              { id: 9, name: 'Елена К.', avatar: '👩‍💼' }
            ],
            tasks: { total: 32, completed: 26 },
            deadline: '2024-02-28',
            createdAt: '2023-12-05',
            isFavorite: true,
            budget: 120000,
            tags: ['VR', 'Health', 'Gaming']
          },
          {
            id: 4,
            title: 'Smart Home Hub',
            description: 'Центральная система управления умным домом',
            status: 'completed',
            progress: 100,
            category: 'IoT',
            team: [
              { id: 10, name: 'Михаил Н.', avatar: '👨‍🔧' },
              { id: 11, name: 'Светлана Б.', avatar: '👩‍💻' }
            ],
            tasks: { total: 28, completed: 28 },
            deadline: '2024-01-30',
            createdAt: '2023-11-15',
            isFavorite: false,
            budget: 60000,
            tags: ['IoT', 'Hardware', 'AI']
          },
          {
            id: 5,
            title: 'Online Learning Platform',
            description: 'Образовательная платформа с персонализированным обучением',
            status: 'on-hold',
            progress: 45,
            category: 'Education',
            team: [
              { id: 12, name: 'Наталья Ш.', avatar: '👩‍🏫' }
            ],
            tasks: { total: 20, completed: 9 },
            deadline: '2024-05-10',
            createdAt: '2024-01-05',
            isFavorite: false,
            budget: 90000,
            tags: ['EdTech', 'AI', 'Web']
          },
          {
            id: 6,
            title: 'Blockchain Voting System',
            description: 'Безопасная система голосования на блокчейне',
            status: 'active',
            progress: 55,
            category: 'Technology',
            team: [
              { id: 13, name: 'Артем Г.', avatar: '👨‍💻' },
              { id: 14, name: 'Юлия Т.', avatar: '👩‍💼' },
              { id: 15, name: 'Максим Ф.', avatar: '👨‍🔬' }
            ],
            tasks: { total: 18, completed: 10 },
            deadline: '2024-06-01',
            createdAt: '2024-01-20',
            isFavorite: true,
            budget: 150000,
            tags: ['Blockchain', 'Security', 'Web3']
          }
        ]
        
        setProjects(mockProjects)
        setFilteredProjects(mockProjects)
      } catch (error) {
        console.error('Error fetching projects:', error)
        showNotification('Ошибка загрузки проектов', 'error')
      } finally {
        setLoading(false)
      }
    }

    fetchProjects()
  }, [showNotification])

  // Filter and search projects
  useEffect(() => {
    let result = [...projects]

    // Search filter
    if (searchQuery) {
      result = result.filter(project =>
        project.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        project.tags.some(tag => tag.toLowerCase().includes(searchQuery.toLowerCase()))
      )
    }

    // Status filter
    if (filterStatus !== 'all') {
      result = result.filter(project => project.status === filterStatus)
    }

    // Sorting
    switch (sortBy) {
      case 'recent':
        result.sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt))
        break
      case 'progress':
        result.sort((a, b) => b.progress - a.progress)
        break
      case 'deadline':
        result.sort((a, b) => new Date(a.deadline) - new Date(b.deadline))
        break
      case 'budget':
        result.sort((a, b) => b.budget - a.budget)
        break
      case 'name':
        result.sort((a, b) => a.title.localeCompare(b.title))
        break
      default:
        break
    }

    setFilteredProjects(result)
  }, [projects, searchQuery, filterStatus, sortBy])

  // Get status info
  const getStatusInfo = (status) => {
    switch (status) {
      case 'active':
        return {
          label: 'Активный',
          color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
          icon: CheckCircleIcon
        }
      case 'planning':
        return {
          label: 'Планирование',
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
          icon: ClockIcon
        }
      case 'on-hold':
        return {
          label: 'Приостановлен',
          color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200',
          icon: ExclamationTriangleIcon
        }
      case 'completed':
        return {
          label: 'Завершён',
          color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
          icon: CheckCircleIcon
        }
      default:
        return {
          label: 'Неизвестно',
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
          icon: ClockIcon
        }
    }
  }

  // Get progress color
  const getProgressColor = (progress) => {
    if (progress >= 80) return 'bg-green-500'
    if (progress >= 50) return 'bg-blue-500'
    if (progress >= 25) return 'bg-yellow-500'
    return 'bg-red-500'
  }

  // Calculate days until deadline
  const getDaysUntilDeadline = (deadline) => {
    const today = new Date()
    const deadlineDate = new Date(deadline)
    const diffTime = deadlineDate - today
    const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffDays < 0) return { text: 'Просрочен', color: 'text-red-600 dark:text-red-400' }
    if (diffDays === 0) return { text: 'Сегодня', color: 'text-orange-600 dark:text-orange-400' }
    if (diffDays === 1) return { text: 'Завтра', color: 'text-orange-600 dark:text-orange-400' }
    if (diffDays <= 7) return { text: `${diffDays} дней`, color: 'text-yellow-600 dark:text-yellow-400' }
    return { text: `${diffDays} дней`, color: 'text-gray-600 dark:text-gray-400' }
  }

  // Toggle favorite
  const toggleFavorite = (projectId) => {
    setProjects(prevProjects =>
      prevProjects.map(project =>
        project.id === projectId
          ? { ...project, isFavorite: !project.isFavorite }
          : project
      )
    )
    showNotification('Избранное обновлено', 'success')
  }

  // Delete project
  const handleDelete = (projectId) => {
    if (window.confirm('Вы уверены, что хотите удалить проект?')) {
      setProjects(prevProjects => prevProjects.filter(p => p.id !== projectId))
      setShowMenu(null)
      showNotification('Проект удалён', 'success')
    }
  }

  // Archive project
  const handleArchive = (projectId) => {
    showNotification('Проект перемещён в архив', 'success')
    setShowMenu(null)
  }

  // Get project statistics
  const getStatistics = () => {
    const total = projects.length
    const active = projects.filter(p => p.status === 'active').length
    const completed = projects.filter(p => p.status === 'completed').length
    const avgProgress = projects.reduce((sum, p) => sum + p.progress, 0) / total || 0

    return { total, active, completed, avgProgress: Math.round(avgProgress) }
  }

  const stats = getStatistics()

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка проектов...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div>
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white flex items-center gap-3">
                <RocketLaunchIcon className="w-8 h-8 text-indigo-600" />
                Мои проекты
              </h1>
              <p className="mt-1 text-gray-600 dark:text-gray-400">
                Управляйте и отслеживайте ваши активные проекты
              </p>
            </div>
            <Link
              to="/projects/new"
              className="flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-indigo-600 to-purple-600 text-white rounded-lg hover:from-indigo-700 hover:to-purple-700 transition-all shadow-lg hover:shadow-xl"
            >
              <PlusIcon className="w-5 h-5" />
              Создать проект
            </Link>
          </div>

          {/* Statistics */}
          <div className="mt-6 grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90">Всего проектов</div>
              <div className="text-3xl font-bold mt-1">{stats.total}</div>
            </div>
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90">Активных</div>
              <div className="text-3xl font-bold mt-1">{stats.active}</div>
            </div>
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90">Завершённых</div>
              <div className="text-3xl font-bold mt-1">{stats.completed}</div>
            </div>
            <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90">Средний прогресс</div>
              <div className="text-3xl font-bold mt-1">{stats.avgProgress}%</div>
            </div>
          </div>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
          <div className="flex items-center justify-between flex-wrap gap-4">
            {/* Search */}
            <div className="flex-1 min-w-[200px] max-w-md">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-3 top-1/2 transform -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  placeholder="Поиск проектов..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-full pl-10 pr-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400"
                />
                {searchQuery && (
                  <button
                    onClick={() => setSearchQuery('')}
                    className="absolute right-3 top-1/2 transform -translate-y-1/2"
                  >
                    <XMarkIcon className="w-5 h-5 text-gray-400 hover:text-gray-600" />
                  </button>
                )}
              </div>
            </div>

            {/* Filter Controls */}
            <div className="flex items-center gap-3 flex-wrap">
              {/* Status Filter */}
              <select
                value={filterStatus}
                onChange={(e) => setFilterStatus(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="all">Все статусы</option>
                <option value="active">Активные</option>
                <option value="planning">Планирование</option>
                <option value="on-hold">Приостановлен</option>
                <option value="completed">Завершённые</option>
              </select>

              {/* Sort */}
              <select
                value={sortBy}
                onChange={(e) => setSortBy(e.target.value)}
                className="px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
              >
                <option value="recent">Последние</option>
                <option value="progress">По прогрессу</option>
                <option value="deadline">По дедлайну</option>
                <option value="budget">По бюджету</option>
                <option value="name">По имени</option>
              </select>

              {/* View Mode */}
              <div className="flex items-center gap-2 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Squares2X2Icon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow'
                      : 'text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <ListBulletIcon className="w-5 h-5" />
                </button>
              </div>

              {/* Refresh */}
              <button
                onClick={() => window.location.reload()}
                className="p-2 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                title="Обновить"
              >
                <ArrowPathIcon className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Active Filters Display */}
          {(searchQuery || filterStatus !== 'all') && (
            <div className="mt-4 flex items-center gap-2 flex-wrap">
              <span className="text-sm text-gray-600 dark:text-gray-400">Активные фильтры:</span>
              {searchQuery && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm">
                  Поиск: "{searchQuery}"
                  <button onClick={() => setSearchQuery('')}>
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </span>
              )}
              {filterStatus !== 'all' && (
                <span className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm">
                  Статус: {getStatusInfo(filterStatus).label}
                  <button onClick={() => setFilterStatus('all')}>
                    <XMarkIcon className="w-4 h-4" />
                  </button>
                </span>
              )}
              <button
                onClick={() => {
                  setSearchQuery('')
                  setFilterStatus('all')
                  setSortBy('recent')
                }}
                className="text-sm text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium"
              >
                Сбросить все
              </button>
            </div>
          )}
        </div>

        {/* Results Count */}
        <div className="mt-4 text-sm text-gray-600 dark:text-gray-400">
          Найдено проектов: <span className="font-semibold text-gray-900 dark:text-white">{filteredProjects.length}</span>
        </div>

        {/* Projects Grid/List */}
        {filteredProjects.length === 0 ? (
          <div className="mt-8 text-center py-12">
            <RocketLaunchIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Проекты не найдены
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              {searchQuery || filterStatus !== 'all' 
                ? 'Попробуйте изменить критерии поиска'
                : 'Начните создавать свои первые проекты'}
            </p>
            <Link
              to="/projects/new"
              className="inline-flex items-center gap-2 px-6 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              <PlusIcon className="w-5 h-5" />
              Создать первый проект
            </Link>
          </div>
        ) : (
          <div className={`mt-6 ${
            viewMode === 'grid' 
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6' 
              : 'space-y-4'
          }`}>
            {filteredProjects.map((project) => {
              const statusInfo = getStatusInfo(project.status)
              const StatusIcon = statusInfo.icon
              const deadline = getDaysUntilDeadline(project.deadline)

              return viewMode === 'grid' ? (
                // Grid View
                <div
                  key={project.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-shadow overflow-hidden group"
                >
                  {/* Header */}
                  <div className="p-6 border-b border-gray-200 dark:border-gray-700">
                    <div className="flex items-start justify-between mb-3">
                      <Link
                        to={`/projects/${project.id}`}
                        className="flex-1"
                      >
                        <h3 className="text-lg font-bold text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors line-clamp-2">
                          {project.title}
                        </h3>
                      </Link>
                      <div className="flex items-center gap-2 ml-2">
                        <button
                          onClick={() => toggleFavorite(project.id)}
                          className="text-gray-400 hover:text-yellow-500 transition-colors"
                        >
                          {project.isFavorite ? (
                            <StarIconSolid className="w-5 h-5 text-yellow-500" />
                          ) : (
                            <StarIcon className="w-5 h-5" />
                          )}
                        </button>
                        <div className="relative">
                          <button
                            onClick={() => setShowMenu(showMenu === project.id ? null : project.id)}
                            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                          >
                            <EllipsisVerticalIcon className="w-5 h-5" />
                          </button>
                          {showMenu === project.id && (
                            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-10">
                              <Link
                                to={`/projects/${project.id}/edit`}
                                className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-t-lg"
                              >
                                <PencilIcon className="w-4 h-4" />
                                Редактировать
                              </Link>
                              <button
                                onClick={() => handleArchive(project.id)}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                              >
                                <ArchiveBoxIcon className="w-4 h-4" />
                                Архивировать
                              </button>
                              <button
                                onClick={() => {/* Share logic */}}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                              >
                                <ShareIcon className="w-4 h-4" />
                                Поделиться
                              </button>
                              <button
                                onClick={() => handleDelete(project.id)}
                                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-b-lg"
                              >
                                <TrashIcon className="w-4 h-4" />
                                Удалить
                              </button>
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                    <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-2">
                      {project.description}
                    </p>
                  </div>

                  {/* Content */}
                  <div className="p-6 space-y-4">
                    {/* Status and Category */}
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                        <StatusIcon className="w-4 h-4" />
                        {statusInfo.label}
                      </span>
                      <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-xs font-medium">
                        {project.category}
                      </span>
                    </div>

                    {/* Progress */}
                    <div>
                      <div className="flex items-center justify-between mb-2">
                        <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                          Прогресс
                        </span>
                        <span className="text-sm font-bold text-gray-900 dark:text-white">
                          {project.progress}%
                        </span>
                      </div>
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2 overflow-hidden">
                        <div
                          className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(project.progress)}`}
                          style={{ width: `${project.progress}%` }}
                        />
                      </div>
                    </div>

                    {/* Tasks */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Задачи</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {project.tasks.completed} / {project.tasks.total}
                      </span>
                    </div>

                    {/* Deadline */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400 flex items-center gap-1">
                        <CalendarIcon className="w-4 h-4" />
                        Дедлайн
                      </span>
                      <span className={`font-semibold ${deadline.color}`}>
                        {deadline.text}
                      </span>
                    </div>

                    {/* Budget */}
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-gray-600 dark:text-gray-400">Бюджет</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {project.budget.toLocaleString('ru-RU')} ₽
                      </span>
                    </div>

                    {/* Team */}
                    <div>
                      <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Команда</div>
                      <div className="flex items-center -space-x-2">
                        {project.team.slice(0, 4).map((member) => (
                          <div
                            key={member.id}
                            className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold border-2 border-white dark:border-gray-800"
                            title={member.name}
                          >
                            {member.avatar}
                          </div>
                        ))}
                        {project.team.length > 4 && (
                          <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 text-xs font-semibold border-2 border-white dark:border-gray-800">
                            +{project.team.length - 4}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* Tags */}
                    <div className="flex flex-wrap gap-2">
                      {project.tags.map((tag) => (
                        <span
                          key={tag}
                          className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs"
                        >
                          #{tag}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Footer */}
                  <div className="px-6 py-4 bg-gray-50 dark:bg-gray-700/50 border-t border-gray-200 dark:border-gray-700">
                    <Link
                      to={`/projects/${project.id}`}
                      className="flex items-center justify-center gap-2 text-indigo-600 dark:text-indigo-400 hover:text-indigo-700 dark:hover:text-indigo-300 font-medium text-sm transition-colors"
                    >
                      Подробнее
                      <ArrowTrendingUpIcon className="w-4 h-4" />
                    </Link>
                  </div>
                </div>
              ) : (
                // List View
                <div
                  key={project.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-shadow p-6"
                >
                  <div className="flex items-start gap-6">
                    {/* Left - Main Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-start justify-between mb-3">
                        <div className="flex-1">
                          <Link
                            to={`/projects/${project.id}`}
                            className="text-xl font-bold text-gray-900 dark:text-white hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                          >
                            {project.title}
                          </Link>
                          <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                            {project.description}
                          </p>
                        </div>
                        <div className="flex items-center gap-2 ml-4">
                          <button
                            onClick={() => toggleFavorite(project.id)}
                            className="text-gray-400 hover:text-yellow-500 transition-colors"
                          >
                            {project.isFavorite ? (
                              <StarIconSolid className="w-5 h-5 text-yellow-500" />
                            ) : (
                              <StarIcon className="w-5 h-5" />
                            )}
                          </button>
                          <div className="relative">
                            <button
                              onClick={() => setShowMenu(showMenu === project.id ? null : project.id)}
                              className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                            >
                              <EllipsisVerticalIcon className="w-5 h-5" />
                            </button>
                            {showMenu === project.id && (
                              <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-700 rounded-lg shadow-lg border border-gray-200 dark:border-gray-600 z-10">
                                <Link
                                  to={`/projects/${project.id}/edit`}
                                  className="flex items-center gap-2 px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600 rounded-t-lg"
                                >
                                  <PencilIcon className="w-4 h-4" />
                                  Редактировать
                                </Link>
                                <button
                                  onClick={() => handleArchive(project.id)}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                  <ArchiveBoxIcon className="w-4 h-4" />
                                  Архивировать
                                </button>
                                <button
                                  onClick={() => {/* Share logic */}}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-600"
                                >
                                  <ShareIcon className="w-4 h-4" />
                                  Поделиться
                                </button>
                                <button
                                  onClick={() => handleDelete(project.id)}
                                  className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-b-lg"
                                >
                                  <TrashIcon className="w-4 h-4" />
                                  Удалить
                                </button>
                              </div>
                            )}
                          </div>
                        </div>
                      </div>

                      <div className="flex items-center gap-4 flex-wrap mb-4">
                        <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-xs font-medium ${statusInfo.color}`}>
                          <StatusIcon className="w-4 h-4" />
                          {statusInfo.label}
                        </span>
                        <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-xs font-medium">
                          {project.category}
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                          <CalendarIcon className="w-4 h-4" />
                          <span className={deadline.color}>{deadline.text}</span>
                        </span>
                        <span className="text-sm text-gray-600 dark:text-gray-400">
                          Бюджет: <span className="font-semibold text-gray-900 dark:text-white">
                            {project.budget.toLocaleString('ru-RU')} ₽
                          </span>
                        </span>
                      </div>

                      <div className="flex flex-wrap gap-2">
                        {project.tags.map((tag) => (
                          <span
                            key={tag}
                            className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded text-xs"
                          >
                            #{tag}
                          </span>
                        ))}
                      </div>
                    </div>

                    {/* Right - Stats */}
                    <div className="flex-shrink-0 w-64 space-y-4">
                      {/* Progress */}
                      <div>
                        <div className="flex items-center justify-between mb-2">
                          <span className="text-sm font-medium text-gray-700 dark:text-gray-300">
                            Прогресс
                          </span>
                          <span className="text-sm font-bold text-gray-900 dark:text-white">
                            {project.progress}%
                          </span>
                        </div>
                        <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                          <div
                            className={`h-2 rounded-full transition-all duration-500 ${getProgressColor(project.progress)}`}
                            style={{ width: `${project.progress}%` }}
                          />
                        </div>
                      </div>

                      {/* Tasks */}
                      <div className="flex items-center justify-between text-sm">
                        <span className="text-gray-600 dark:text-gray-400">Задачи</span>
                        <span className="font-semibold text-gray-900 dark:text-white">
                          {project.tasks.completed} / {project.tasks.total}
                        </span>
                      </div>

                      {/* Team */}
                      <div>
                        <div className="text-sm text-gray-600 dark:text-gray-400 mb-2">Команда</div>
                        <div className="flex items-center -space-x-2">
                          {project.team.slice(0, 5).map((member) => (
                            <div
                              key={member.id}
                              className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm font-semibold border-2 border-white dark:border-gray-800"
                              title={member.name}
                            >
                              {member.avatar}
                            </div>
                          ))}
                          {project.team.length > 5 && (
                            <div className="w-8 h-8 rounded-full bg-gray-300 dark:bg-gray-600 flex items-center justify-center text-gray-700 dark:text-gray-300 text-xs font-semibold border-2 border-white dark:border-gray-800">
                              +{project.team.length - 5}
                            </div>
                          )}
                        </div>
                      </div>

                      <Link
                        to={`/projects/${project.id}`}
                        className="block text-center px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors text-sm font-medium"
                      >
                        Открыть проект
                      </Link>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}