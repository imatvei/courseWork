import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import {
  MagnifyingGlassIcon,
  FunnelIcon,
  PlusIcon,
  UserGroupIcon,
  SparklesIcon,
  FireIcon,
  TrophyIcon,
  CheckBadgeIcon,
  MapPinIcon,
  CalendarIcon,
  UsersIcon,
  BriefcaseIcon,
  AcademicCapIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  StarIcon,
  RocketLaunchIcon,
  CodeBracketIcon,
  PaintBrushIcon,
  LightBulbIcon,
  ChartBarIcon,
  CogIcon,
  BuildingOfficeIcon,
  GlobeAltIcon,
  ClockIcon,
  BoltIcon,
  ShieldCheckIcon,
  ArrowTrendingUpIcon,
  Squares2X2Icon,
  ListBulletIcon,
  XMarkIcon
} from '@heroicons/react/24/outline'
import {
  HeartIcon as HeartIconSolid,
  StarIcon as StarIconSolid,
  FireIcon as FireIconSolid
} from '@heroicons/react/24/solid'

export default function Teams() {
  const { user } = useAuth()
  const { showNotification } = useNotification()

  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [searchQuery, setSearchQuery] = useState('')
  const [selectedCategory, setSelectedCategory] = useState('all')
  const [selectedSize, setSelectedSize] = useState('all')
  const [selectedLocation, setSelectedLocation] = useState('all')
  const [selectedExperience, setSelectedExperience] = useState('all')
  const [sortBy, setSortBy] = useState('popular')
  const [showFilters, setShowFilters] = useState(false)
  const [viewMode, setViewMode] = useState('grid')

  // Categories
  const categories = [
    { id: 'all', label: 'Все команды', icon: UserGroupIcon },
    { id: 'development', label: 'Разработка', icon: CodeBracketIcon },
    { id: 'design', label: 'Дизайн', icon: PaintBrushIcon },
    { id: 'marketing', label: 'Маркетинг', icon: ChartBarIcon },
    { id: 'business', label: 'Бизнес', icon: BriefcaseIcon },
    { id: 'research', label: 'Исследования', icon: AcademicCapIcon },
    { id: 'startup', label: 'Стартап', icon: RocketLaunchIcon }
  ]

  const teamSizes = [
    { id: 'all', label: 'Любой размер' },
    { id: 'small', label: '2-5 человек' },
    { id: 'medium', label: '6-15 человек' },
    { id: 'large', label: '16+ человек' }
  ]

  const locations = [
    { id: 'all', label: 'Любая локация' },
    { id: 'remote', label: 'Удаленно' },
    { id: 'moscow', label: 'Москва' },
    { id: 'spb', label: 'Санкт-Петербург' },
    { id: 'hybrid', label: 'Гибрид' }
  ]

  const experienceLevels = [
    { id: 'all', label: 'Любой опыт' },
    { id: 'junior', label: 'Junior' },
    { id: 'middle', label: 'Middle' },
    { id: 'senior', label: 'Senior' },
    { id: 'mixed', label: 'Смешанный' }
  ]

  const sortOptions = [
    { id: 'popular', label: 'Популярные' },
    { id: 'newest', label: 'Новые' },
    { id: 'active', label: 'Активные' },
    { id: 'rating', label: 'Рейтинг' }
  ]

  // Fetch teams
  useEffect(() => {
    const fetchTeams = async () => {
      try {
        setLoading(true)
        await new Promise(resolve => setTimeout(resolve, 1000))

        const mockTeams = [
          {
            id: 1,
            name: 'InnovateLab',
            tagline: 'Создаем будущее с помощью AI',
            description: 'Команда энтузиастов, специализирующихся на разработке AI-решений для бизнеса.',
            avatar: '🚀',
            category: 'development',
            size: 8,
            location: 'remote',
            experience: 'mixed',
            rating: 4.9,
            members: [
              { id: 1, name: 'Анна С.', avatar: '👩‍💻', role: 'Team Lead' },
              { id: 2, name: 'Игорь П.', avatar: '👨‍💻', role: 'ML Engineer' },
              { id: 3, name: 'Мария К.', avatar: '👩‍🎨', role: 'UX Designer' },
              { id: 4, name: 'Дмитрий Л.', avatar: '👨‍💼', role: 'Product Manager' }
            ],
            projects: 12,
            completedProjects: 9,
            activeProjects: 3,
            skills: ['Python', 'TensorFlow', 'React', 'Docker', 'AWS'],
            achievements: ['Best AI Project 2023', 'Top Innovators'],
            founded: '2022-03-15',
            likes: 234,
            followers: 567,
            isVerified: true,
            isTrending: true,
            isHiring: true,
            isLiked: false,
            openPositions: ['Frontend Developer', 'ML Engineer']
          },
          {
            id: 2,
            name: 'DesignMinds',
            tagline: 'Превращаем идеи в визуальные шедевры',
            description: 'Креативная студия дизайна с фокусом на UI/UX, брендинг и motion-дизайн.',
            avatar: '🎨',
            category: 'design',
            size: 5,
            location: 'moscow',
            experience: 'senior',
            rating: 4.8,
            members: [
              { id: 5, name: 'Ольга В.', avatar: '👩‍🎨', role: 'Art Director' },
              { id: 6, name: 'Алексей М.', avatar: '👨‍🎨', role: 'UI Designer' },
              { id: 7, name: 'Елена Р.', avatar: '👩‍💼', role: 'UX Researcher' }
            ],
            projects: 28,
            completedProjects: 25,
            activeProjects: 3,
            skills: ['Figma', 'Adobe Creative Suite', 'Prototyping', 'Branding'],
            achievements: ['Design Award 2023'],
            founded: '2020-06-20',
            likes: 189,
            followers: 423,
            isVerified: true,
            isTrending: false,
            isHiring: true,
            isLiked: false,
            openPositions: ['Motion Designer']
          },
          {
            id: 3,
            name: 'GrowthHackers',
            tagline: 'Взрывной рост вашего бизнеса',
            description: 'Команда маркетологов и аналитиков, специализирующихся на growth-стратегиях.',
            avatar: '📈',
            category: 'marketing',
            size: 6,
            location: 'remote',
            experience: 'middle',
            rating: 4.7,
            members: [
              { id: 8, name: 'Петр И.', avatar: '👨‍💼', role: 'Growth Lead' },
              { id: 9, name: 'Наталья С.', avatar: '👩‍💻', role: 'Data Analyst' }
            ],
            projects: 15,
            completedProjects: 12,
            activeProjects: 3,
            skills: ['Google Analytics', 'SEO', 'Performance Marketing', 'CRM'],
            achievements: ['Top Marketing Team 2023'],
            founded: '2021-09-10',
            likes: 156,
            followers: 389,
            isVerified: false,
            isTrending: true,
            isHiring: false,
            isLiked: false,
            openPositions: []
          },
          {
            id: 4,
            name: 'CodeCrafters',
            tagline: 'Мастера чистого кода',
            description: 'Full-stack разработчики с опытом создания масштабируемых веб-приложений.',
            avatar: '💻',
            category: 'development',
            size: 12,
            location: 'spb',
            experience: 'senior',
            rating: 4.9,
            members: [
              { id: 11, name: 'Максим Т.', avatar: '👨‍💻', role: 'Tech Lead' },
              { id: 12, name: 'Виктория Л.', avatar: '👩‍💻', role: 'Backend Developer' }
            ],
            projects: 34,
            completedProjects: 30,
            activeProjects: 4,
            skills: ['React', 'Node.js', 'PostgreSQL', 'Kubernetes'],
            achievements: ['Best Development Team 2023'],
            founded: '2019-01-15',
            likes: 312,
            followers: 678,
            isVerified: true,
            isTrending: true,
            isHiring: true,
            isLiked: false,
            openPositions: ['Senior Backend Developer', 'DevOps Engineer']
          },
          {
            id: 5,
            name: 'StartupBoost',
            tagline: 'От идеи до успешного продукта',
            description: 'Помогаем стартапам превратить идею в работающий бизнес.',
            avatar: '🚀',
            category: 'startup',
            size: 10,
            location: 'hybrid',
            experience: 'mixed',
            rating: 4.6,
            members: [
              { id: 15, name: 'Александр Н.', avatar: '👨‍💼', role: 'CEO' },
              { id: 16, name: 'Юлия М.', avatar: '👩‍💻', role: 'CTO' }
            ],
            projects: 18,
            completedProjects: 14,
            activeProjects: 4,
            skills: ['Business Strategy', 'Product Management', 'MVP Development'],
            achievements: ['10 Successful Launches'],
            founded: '2021-03-01',
            likes: 198,
            followers: 445,
            isVerified: true,
            isTrending: false,
            isHiring: true,
            isLiked: false,
            openPositions: ['Product Manager']
          },
          {
            id: 6,
            name: 'DataWizards',
            tagline: 'Магия данных и аналитики',
            description: 'Команда Data Scientists и аналитиков для прогнозных моделей.',
            avatar: '🔮',
            category: 'research',
            size: 7,
            location: 'remote',
            experience: 'senior',
            rating: 4.8,
            members: [
              { id: 18, name: 'Олег В.', avatar: '👨‍🔬', role: 'Lead Data Scientist' }
            ],
            projects: 22,
            completedProjects: 19,
            activeProjects: 3,
            skills: ['Python', 'R', 'SQL', 'Tableau', 'Machine Learning'],
            achievements: ['Data Science Excellence Award'],
            founded: '2020-11-10',
            likes: 167,
            followers: 501,
            isVerified: true,
            isTrending: false,
            isHiring: false,
            isLiked: false,
            openPositions: []
          }
        ]

        setTeams(mockTeams)
      } catch (error) {
        console.error('Error fetching teams:', error)
        showNotification('Ошибка загрузки команд', 'error')
      } finally {
        setLoading(false)
      }
    }

    fetchTeams()
  }, [showNotification])

  // Filter teams
  const filteredTeams = teams.filter(team => {
    const matchesSearch = team.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         team.tagline.toLowerCase().includes(searchQuery.toLowerCase()) ||
                         team.description.toLowerCase().includes(searchQuery.toLowerCase())
    
    const matchesCategory = selectedCategory === 'all' || team.category === selectedCategory
    
    const matchesSize = selectedSize === 'all' ||
      (selectedSize === 'small' && team.size <= 5) ||
      (selectedSize === 'medium' && team.size >= 6 && team.size <= 15) ||
      (selectedSize === 'large' && team.size > 15)
    
    const matchesLocation = selectedLocation === 'all' || team.location === selectedLocation
    const matchesExperience = selectedExperience === 'all' || team.experience === selectedExperience

    return matchesSearch && matchesCategory && matchesSize && matchesLocation && matchesExperience
  })

  // Sort teams
  const sortedTeams = [...filteredTeams].sort((a, b) => {
    switch (sortBy) {
      case 'popular':
        return (b.followers + b.likes) - (a.followers + a.likes)
      case 'newest':
        return new Date(b.founded) - new Date(a.founded)
      case 'active':
        return b.activeProjects - a.activeProjects
      case 'rating':
        return b.rating - a.rating
      default:
        return 0
    }
  })

  const getCategoryIcon = (categoryId) => {
    const category = categories.find(c => c.id === categoryId)
    return category ? category.icon : UserGroupIcon
  }

  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ru-RU', { year: 'numeric', month: 'long' })
  }

  const toggleLike = (teamId) => {
    setTeams(teams.map(team => {
      if (team.id === teamId) {
        return {
          ...team,
          likes: team.isLiked ? team.likes - 1 : team.likes + 1,
          isLiked: !team.isLiked
        }
      }
      return team
    }))
  }

  const statsCards = [
    {
      label: 'Всего команд',
      value: teams.length,
      icon: UserGroupIcon,
      color: 'from-blue-500 to-indigo-600',
      trend: '+12%'
    },
    {
      label: 'Активных проектов',
      value: teams.reduce((sum, team) => sum + team.activeProjects, 0),
      icon: RocketLaunchIcon,
      color: 'from-green-500 to-emerald-600',
      trend: '+8%'
    },
    {
      label: 'Вакансий открыто',
      value: teams.reduce((sum, team) => sum + team.openPositions.length, 0),
      icon: BriefcaseIcon,
      color: 'from-purple-500 to-pink-600',
      trend: '+15%'
    },
    {
      label: 'Средний рейтинг',
      value: (teams.reduce((sum, team) => sum + team.rating, 0) / teams.length).toFixed(1),
      icon: StarIcon,
      color: 'from-yellow-500 to-orange-600',
      trend: '+0.2'
    }
  ]

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка команд...</p>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Hero Section */}
      <div className="bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <div className="text-center mb-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 bg-white/20 backdrop-blur-sm rounded-full mb-4">
              <SparklesIcon className="w-5 h-5" />
              <span className="text-sm font-medium">Найдите свою команду мечты</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Команды профессионалов
            </h1>
            <p className="text-xl text-white/90 max-w-3xl mx-auto mb-8">
              Присоединяйтесь к лучшим командам или создайте свою. Вместе мы достигнем большего!
            </p>
            
            <div className="max-w-3xl mx-auto">
              <div className="relative">
                <MagnifyingGlassIcon className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Поиск по названию, описанию или навыкам..."
                  className="w-full pl-12 pr-4 py-4 bg-white dark:bg-gray-800 text-gray-900 dark:text-white rounded-xl shadow-lg focus:ring-2 focus:ring-white/50 focus:outline-none"
                />
              </div>
            </div>
          </div>

          <div className="flex items-center justify-center gap-3 flex-wrap">
            {categories.map((category) => {
              const Icon = category.icon
              return (
                <button
                  key={category.id}
                  onClick={() => setSelectedCategory(category.id)}
                  className={`flex items-center gap-2 px-4 py-2 rounded-lg font-medium transition-all ${
                    selectedCategory === category.id
                      ? 'bg-white text-indigo-600 shadow-lg'
                      : 'bg-white/20 hover:bg-white/30 backdrop-blur-sm'
                  }`}
                >
                  <Icon className="w-4 h-4" />
                  <span className="text-sm">{category.label}</span>
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-8">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6 mb-8">
          {statsCards.map((stat, index) => {
            const Icon = stat.icon
            return (
              <div
                key={index}
                className={`bg-gradient-to-br ${stat.color} rounded-xl shadow-lg p-6 text-white transform hover:scale-105 transition-transform`}
              >
                <div className="flex items-center justify-between mb-4">
                  <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center backdrop-blur-sm">
                    <Icon className="w-6 h-6" />
                  </div>
                  <span className="text-sm font-semibold bg-white/20 px-2 py-1 rounded">
                    {stat.trend}
                  </span>
                </div>
                <div className="text-3xl font-bold mb-1">{stat.value}</div>
                <div className="text-sm opacity-90">{stat.label}</div>
              </div>
            )
          })}
        </div>

        {/* Filters and Controls */}
        <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 mb-8">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4 flex-wrap">
              <button
                onClick={() => setShowFilters(!showFilters)}
                className="flex items-center gap-2 px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors"
              >
                <FunnelIcon className="w-5 h-5" />
                <span>Фильтры</span>
                {(selectedSize !== 'all' || selectedLocation !== 'all' || selectedExperience !== 'all') && (
                  <span className="w-2 h-2 bg-indigo-600 rounded-full"></span>
                )}
              </button>

              <div className="flex items-center gap-2">
                <span className="text-sm text-gray-600 dark:text-gray-400">Сортировка:</span>
                <select
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value)}
                  className="px-4 py-2 bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg border-none focus:ring-2 focus:ring-indigo-500"
                >
                  {sortOptions.map((option) => (
                    <option key={option.id} value={option.id}>
                      {option.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="text-sm text-gray-600 dark:text-gray-400">
                Найдено: <span className="font-semibold text-gray-900 dark:text-white">{sortedTeams.length}</span> команд
              </div>
            </div>

            <div className="flex items-center gap-2">
              <div className="flex items-center gap-1 bg-gray-100 dark:bg-gray-700 rounded-lg p-1">
                <button
                  onClick={() => setViewMode('grid')}
                  className={`p-2 rounded ${
                    viewMode === 'grid'
                      ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <Squares2X2Icon className="w-5 h-5" />
                </button>
                <button
                  onClick={() => setViewMode('list')}
                  className={`p-2 rounded ${
                    viewMode === 'list'
                      ? 'bg-white dark:bg-gray-600 text-indigo-600 dark:text-indigo-400 shadow'
                      : 'text-gray-600 dark:text-gray-400'
                  }`}
                >
                  <ListBulletIcon className="w-5 h-5" />
                </button>
              </div>

              <Link
                to="/teams/new"
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
              >
                <PlusIcon className="w-5 h-5" />
                <span>Создать команду</span>
              </Link>
            </div>
          </div>

          {/* Expandable Filters */}
          {showFilters && (
            <div className="mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Размер команды
                  </label>
                  <select
                    value={selectedSize}
                    onChange={(e) => setSelectedSize(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
                  >
                    {teamSizes.map((size) => (
                      <option key={size.id} value={size.id}>
                        {size.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Локация
                  </label>
                  <select
                    value={selectedLocation}
                    onChange={(e) => setSelectedLocation(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
                  >
                    {locations.map((location) => (
                      <option key={location.id} value={location.id}>
                        {location.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Уровень опыта
                  </label>
                  <select
                    value={selectedExperience}
                    onChange={(e) => setSelectedExperience(e.target.value)}
                    className="w-full px-4 py-2 bg-gray-50 dark:bg-gray-700 text-gray-900 dark:text-white rounded-lg border border-gray-300 dark:border-gray-600 focus:ring-2 focus:ring-indigo-500"
                  >
                    {experienceLevels.map((level) => (
                      <option key={level.id} value={level.id}>
                        {level.label}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="mt-4 flex justify-end">
                <button
                  onClick={() => {
                    setSelectedSize('all')
                    setSelectedLocation('all')
                    setSelectedExperience('all')
                  }}
                  className="text-sm text-indigo-600 dark:text-indigo-400 hover:underline"
                >
                  Сбросить фильтры
                </button>
              </div>
            </div>
          )}
        </div>

        {/* Teams Grid/List */}
        {sortedTeams.length === 0 ? (
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-12 text-center">
            <UserGroupIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
              Команды не найдены
            </h3>
            <p className="text-gray-600 dark:text-gray-400 mb-6">
              Попробуйте изменить параметры поиска или фильтры
            </p>
            <button
              onClick={() => {
                setSearchQuery('')
                setSelectedCategory('all')
                setSelectedSize('all')
                setSelectedLocation('all')
                setSelectedExperience('all')
              }}
              className="px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
            >
              Сбросить все фильтры
            </button>
          </div>
        ) : (
          <div className={
            viewMode === 'grid'
              ? 'grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8'
              : 'space-y-4 mb-8'
          }>
            {sortedTeams.map((team) => (
              <TeamCard
                key={team.id}
                team={team}
                viewMode={viewMode}
                onLike={toggleLike}
                getCategoryIcon={getCategoryIcon}
                formatDate={formatDate}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}

// Team Card Component
function TeamCard({ team, viewMode, onLike, getCategoryIcon, formatDate }) {
  const CategoryIcon = getCategoryIcon(team.category)

  if (viewMode === 'list') {
    return (
      <Link
        to={`/teams/${team.id}`}
        className="block bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all p-6"
      >
        <div className="flex items-start gap-6">
          {/* Avatar */}
          <div className="flex-shrink-0">
            <div className="w-20 h-20 rounded-xl bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-4xl shadow-lg">
              {team.avatar}
            </div>
          </div>

          {/* Content */}
          <div className="flex-1 min-w-0">
            <div className="flex items-start justify-between mb-2">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                    {team.name}
                  </h3>
                  {team.isVerified && (
                    <CheckBadgeIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                  )}
                  {team.isTrending && (
                    <div className="flex items-center gap-1 px-2 py-0.5 bg-orange-100 dark:bg-orange-900 text-orange-600 dark:text-orange-400 rounded-full text-xs font-medium">
                      <FireIconSolid className="w-3 h-3" />
                      <span>Trending</span>
                    </div>
                  )}
                </div>
                <p className="text-sm text-gray-600 dark:text-gray-400 mb-2">
                  {team.tagline}
                </p>
              </div>

              {/* Rating */}
              <div className="flex items-center gap-1 ml-4">
                <StarIconSolid className="w-5 h-5 text-yellow-500" />
                <span className="font-semibold text-gray-900 dark:text-white">
                  {team.rating}
                </span>
              </div>
            </div>

            <p className="text-gray-600 dark:text-gray-400 mb-4 line-clamp-2">
              {team.description}
            </p>

            {/* Stats and Info */}
            <div className="flex items-center gap-6 text-sm text-gray-600 dark:text-gray-400 mb-4">
              <div className="flex items-center gap-1">
                <UsersIcon className="w-4 h-4" />
                <span>{team.size} участников</span>
              </div>
              <div className="flex items-center gap-1">
                <RocketLaunchIcon className="w-4 h-4" />
                <span>{team.activeProjects} активных</span>
              </div>
              <div className="flex items-center gap-1">
                <MapPinIcon className="w-4 h-4" />
                <span className="capitalize">
                  {team.location === 'remote' ? 'Удаленно' : team.location}
                </span>
              </div>
              <div className="flex items-center gap-1">
                <CategoryIcon className="w-4 h-4" />
                <span className="capitalize">{team.category}</span>
              </div>
            </div>

            {/* Skills */}
            <div className="flex items-center gap-2 flex-wrap mb-4">
              {team.skills.slice(0, 5).map((skill) => (
                <span
                  key={skill}
                  className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded text-xs font-medium"
                >
                  {skill}
                </span>
              ))}
              {team.skills.length > 5 && (
                <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs font-medium">
                  +{team.skills.length - 5}
                </span>
              )}
            </div>

            {/* Footer */}
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-4">
                <button
                  onClick={(e) => {
                    e.preventDefault()
                    onLike(team.id)
                  }}
                  className="flex items-center gap-1 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
                >
                  {team.isLiked ? (
                    <HeartIconSolid className="w-5 h-5 text-red-600" />
                  ) : (
                    <HeartIcon className="w-5 h-5" />
                  )}
                  <span className="text-sm font-medium">{team.likes}</span>
                </button>
                <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
                  <UsersIcon className="w-5 h-5" />
                  <span className="text-sm font-medium">{team.followers}</span>
                </div>
              </div>

              {team.isHiring && (
                <div className="flex items-center gap-2 px-3 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg">
                  <BriefcaseIcon className="w-4 h-4" />
                  <span className="text-sm font-medium">
                    {team.openPositions.length} вакансий
                  </span>
                </div>
              )}
            </div>
          </div>
        </div>
      </Link>
    )
  }

  // Grid view
  return (
    <Link
      to={`/teams/${team.id}`}
      className="block bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-xl transition-all overflow-hidden group"
    >
      {/* Header with gradient */}
      <div className="h-32 bg-gradient-to-br from-indigo-500 to-purple-600 relative">
        <div className="absolute inset-0 bg-black/10 group-hover:bg-black/20 transition-colors"></div>
        {team.isTrending && (
          <div className="absolute top-3 right-3 flex items-center gap-1 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-orange-600 text-xs font-medium">
            <FireIconSolid className="w-3 h-3" />
            <span>Trending</span>
          </div>
        )}
        {team.isHiring && (
          <div className="absolute top-3 left-3 flex items-center gap-1 px-2 py-1 bg-white/90 backdrop-blur-sm rounded-full text-green-600 text-xs font-medium">
            <BriefcaseIcon className="w-3 h-3" />
            <span>Hiring</span>
          </div>
        )}
      </div>

      {/* Avatar */}
      <div className="px-6 -mt-12 mb-4">
        <div className="w-20 h-20 rounded-xl bg-white dark:bg-gray-700 shadow-lg flex items-center justify-center text-4xl border-4 border-white dark:border-gray-800">
          {team.avatar}
        </div>
      </div>

      {/* Content */}
      <div className="px-6 pb-6">
        <div className="flex items-center gap-2 mb-2">
          <h3 className="text-lg font-bold text-gray-900 dark:text-white truncate">
            {team.name}
          </h3>
          {team.isVerified && (
            <CheckBadgeIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0" />
          )}
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {team.tagline}
        </p>

        {/* Stats */}
        <div className="grid grid-cols-3 gap-2 mb-4 py-3 border-y border-gray-200 dark:border-gray-700">
          <div className="text-center">
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {team.size}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Участников</div>
          </div>
          <div className="text-center border-x border-gray-200 dark:border-gray-700">
            <div className="text-lg font-bold text-gray-900 dark:text-white">
              {team.activeProjects}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Проектов</div>
          </div>
          <div className="text-center">
            <div className="flex items-center justify-center gap-1 text-lg font-bold text-gray-900 dark:text-white">
              <StarIconSolid className="w-4 h-4 text-yellow-500" />
              {team.rating}
            </div>
            <div className="text-xs text-gray-600 dark:text-gray-400">Рейтинг</div>
          </div>
        </div>

        {/* Skills */}
        <div className="flex items-center gap-2 flex-wrap mb-4">
          {team.skills.slice(0, 3).map((skill) => (
            <span
              key={skill}
              className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded text-xs font-medium"
            >
              {skill}
            </span>
          ))}
          {team.skills.length > 3 && (
            <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-600 dark:text-gray-400 rounded text-xs font-medium">
              +{team.skills.length - 3}
            </span>
          )}
        </div>

        {/* Members preview */}
        <div className="flex items-center gap-2 mb-4">
          <div className="flex -space-x-2">
            {team.members.slice(0, 4).map((member, index) => (
              <div
                key={index}
                className="w-8 h-8 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-sm border-2 border-white dark:border-gray-800"
                title={member.name}
              >
                {member.avatar}
              </div>
            ))}
          </div>
          {team.members.length > 4 && (
            <span className="text-xs text-gray-600 dark:text-gray-400">
              +{team.members.length - 4} участников
            </span>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between text-sm">
          <div className="flex items-center gap-3">
            <button
              onClick={(e) => {
                e.preventDefault()
                onLike(team.id)
              }}
              className="flex items-center gap-1 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 transition-colors"
            >
              {team.isLiked ? (
                <HeartIconSolid className="w-4 h-4 text-red-600" />
              ) : (
                <HeartIcon className="w-4 h-4" />
              )}
              <span className="font-medium">{team.likes}</span>
            </button>
            <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
              <UsersIcon className="w-4 h-4" />
              <span className="font-medium">{team.followers}</span>
            </div>
          </div>
          
          <div className="flex items-center gap-1 text-gray-600 dark:text-gray-400">
            <CategoryIcon className="w-4 h-4" />
          </div>
        </div>
      </div>
    </Link>
  )
}