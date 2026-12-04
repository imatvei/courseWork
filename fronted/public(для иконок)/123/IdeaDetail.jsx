import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import {
  ArrowLeftIcon,
  LightBulbIcon,
  HeartIcon,
  ChatBubbleLeftIcon,
  ShareIcon,
  BookmarkIcon,
  EyeIcon,
  PencilIcon,
  TrashIcon,
  FlagIcon,
  SparklesIcon,
  RocketLaunchIcon,
  UserGroupIcon,
  TagIcon,
  CalendarIcon,
  FireIcon,
  CheckCircleIcon,
  XCircleIcon,
  ClockIcon,
  ArrowTrendingUpIcon,
  LightBulbIcon as LightBulbIconOutline,
  BeakerIcon,
  CurrencyDollarIcon,
  ChartBarIcon,
  DocumentTextIcon,
  LinkIcon,
  PhotoIcon,
  PlusIcon,
  PaperAirplaneIcon,
  EllipsisVerticalIcon,
  HandThumbUpIcon,
  HandThumbDownIcon,
  ExclamationTriangleIcon
} from '@heroicons/react/24/outline'
import {
  HeartIcon as HeartIconSolid,
  BookmarkIcon as BookmarkIconSolid,
  StarIcon as StarIconSolid,
  FireIcon as FireIconSolid
} from '@heroicons/react/24/solid'

export default function IdeaDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showNotification } = useNotification()

  const [idea, setIdea] = useState(null)
  const [loading, setLoading] = useState(true)
  const [isLiked, setIsLiked] = useState(false)
  const [isSaved, setIsSaved] = useState(false)
  const [likesCount, setLikesCount] = useState(0)
  const [viewsCount, setViewsCount] = useState(0)
  const [newComment, setNewComment] = useState('')
  const [comments, setComments] = useState([])
  const [showReportModal, setShowReportModal] = useState(false)
  const [showShareModal, setShowShareModal] = useState(false)
  const [activeTab, setActiveTab] = useState('overview') // overview, comments, similar, analysis
  const [voteType, setVoteType] = useState(null) // 'up', 'down', null

  // Fetch idea data
  useEffect(() => {
    const fetchIdea = async () => {
      try {
        setLoading(true)
        
        // Mock data - replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockIdea = {
          id: parseInt(id),
          title: 'AI-ассистент для персонализированного обучения',
          description: 'Интеллектуальная система обучения с адаптивными алгоритмами',
          fullContent: `
## Проблема

Современные образовательные платформы используют единый подход для всех студентов, не учитывая индивидуальные особенности обучения, скорость усвоения материала и предпочитаемые методы изучения.

## Решение

AI-ассистент, который анализирует стиль обучения каждого студента и автоматически адаптирует контент, темп и методологию обучения под его индивидуальные потребности.

## Ключевые возможности

- **Адаптивный контент**: Система анализирует прогресс и автоматически подбирает оптимальные материалы
- **Персонализированный темп**: Каждый студент учится в своем ритме без давления
- **Множественные форматы**: Видео, текст, интерактивные задания, квизы
- **Прогнозирование сложностей**: AI предсказывает темы, которые могут вызвать затруднения
- **Геймификация**: Система достижений и мотивации

## Целевая аудитория

- Студенты онлайн-курсов
- Корпоративные программы обучения
- Школьники и их родители
- Преподаватели и образовательные учреждения

## Бизнес-модель

- Freemium модель с базовым бесплатным доступом
- Подписка для продвинутых функций (AI-рекомендации, детальная аналитика)
- B2B решения для образовательных учреждений
- Лицензирование технологии

## Конкурентные преимущества

- Использование передовых AI/ML алгоритмов
- Глубокая персонализация
- Открытый API для интеграций
- Мультиязычная поддержка

## Технический стек

- **Frontend**: React, Next.js, TypeScript
- **Backend**: Python, FastAPI, PostgreSQL
- **AI/ML**: TensorFlow, PyTorch, Transformers
- **Infrastructure**: AWS, Docker, Kubernetes

## Планируемый MVP (3 месяца)

1. Базовая система адаптивного обучения
2. Интеграция с популярными образовательными платформами
3. Аналитика прогресса студентов
4. Простая система рекомендаций

## Метрики успеха

- Улучшение успеваемости на 40%
- Снижение времени обучения на 25%
- Увеличение вовлеченности студентов на 60%
- Положительные отзывы от 85% пользователей
          `,
          category: 'Education',
          tags: ['AI', 'EdTech', 'Machine Learning', 'Персонализация', 'SaaS'],
          status: 'open',
          stage: 'concept',
          author: {
            id: 1,
            name: 'Анна Смирнова',
            email: 'anna@example.com',
            avatar: '👩‍🎓',
            bio: 'EdTech энтузиаст, бывший преподаватель, 5+ лет в разработке образовательных продуктов',
            skills: ['Product Management', 'UX Design', 'Education'],
            projects: 12,
            ideas: 28,
            followers: 156
          },
          createdAt: '2024-01-25T10:30:00Z',
          updatedAt: '2024-01-28T15:45:00Z',
          likes: 245,
          views: 1834,
          commentsCount: 42,
          saves: 89,
          trending: true,
          featured: true,
          difficulty: 'medium',
          estimatedTime: '3-6 месяцев',
          requiredBudget: '500,000 - 1,000,000 ₽',
          teamSize: '3-5 человек',
          requiredSkills: [
            { name: 'Python Developer', level: 'Senior', count: 1 },
            { name: 'Frontend Developer', level: 'Middle', count: 2 },
            { name: 'ML Engineer', level: 'Senior', count: 1 },
            { name: 'UX Designer', level: 'Middle', count: 1 }
          ],
          milestones: [
            { id: 1, title: 'Исследование рынка', duration: '2 недели', status: 'completed' },
            { id: 2, title: 'Разработка MVP', duration: '3 месяца', status: 'in-progress' },
            { id: 3, title: 'Beta тестирование', duration: '1 месяц', status: 'pending' },
            { id: 4, title: 'Публичный запуск', duration: '2 недели', status: 'pending' }
          ],
          attachments: [
            { id: 1, name: 'Презентация.pdf', size: '2.4 MB', type: 'pdf', url: '#' },
            { id: 2, name: 'Mockups.fig', size: '8.1 MB', type: 'figma', url: '#' },
            { id: 3, name: 'Market Research.xlsx', size: '456 KB', type: 'excel', url: '#' }
          ],
          links: [
            { id: 1, title: 'Похожий проект на GitHub', url: 'https://github.com/example' },
            { id: 2, title: 'Исследование рынка EdTech', url: 'https://example.com/research' },
            { id: 3, title: 'Конкурентный анализ', url: 'https://example.com/analysis' }
          ],
          votes: {
            up: 245,
            down: 18,
            userVote: null
          },
          collaboration: {
            lookingForTeam: true,
            openPositions: ['Frontend Developer', 'ML Engineer'],
            interestedUsers: 23
          },
          aiAnalysis: {
            feasibilityScore: 85,
            marketPotential: 92,
            innovationScore: 88,
            competitionLevel: 'medium',
            recommendations: [
              'Рассмотрите партнерство с существующими образовательными платформами',
              'Начните с узкой ниши (например, изучение языков)',
              'Уделите особое внимание защите данных студентов'
            ],
            risks: [
              'Высокая конкуренция в сегменте EdTech',
              'Необходимость больших данных для обучения AI',
              'Сложность монетизации в начале'
            ],
            opportunities: [
              'Растущий рынок онлайн-образования',
              'Запрос на персонализированное обучение',
              'Возможность масштабирования на международные рынки'
            ]
          },
          similarIdeas: [
            {
              id: 101,
              title: 'Платформа для корпоративного обучения с AI',
              author: 'Михаил К.',
              similarity: 78,
              likes: 156
            },
            {
              id: 102,
              title: 'Адаптивная система для изучения языков',
              author: 'Елена Р.',
              similarity: 65,
              likes: 203
            },
            {
              id: 103,
              title: 'Геймифицированная платформа обучения',
              author: 'Дмитрий С.',
              similarity: 52,
              likes: 89
            }
          ]
        }

        // Mock comments
        const mockComments = [
          {
            id: 1,
            user: { name: 'Петр Иванов', avatar: '👨‍💻', role: 'ML Engineer' },
            text: 'Отличная идея! Работал над похожим проектом. Рекомендую сразу продумать сбор и обработку данных о поведении пользователей - это ключевой момент для персонализации.',
            timestamp: '2024-01-28T12:30:00Z',
            likes: 24,
            replies: [
              {
                id: 11,
                user: { name: 'Анна Смирнова', avatar: '👩‍🎓', role: 'Author' },
                text: 'Спасибо за отзыв! Да, планируем использовать комбинацию явных и неявных сигналов. Уже начали проектировать схему данных.',
                timestamp: '2024-01-28T13:15:00Z',
                likes: 8
              }
            ]
          },
          {
            id: 2,
            user: { name: 'Мария Козлова', avatar: '👩‍🏫', role: 'Teacher' },
            text: 'Как преподаватель с 10-летним стажем могу сказать - это именно то, что нужно! Каждый студент учится по-своему, но у нас нет инструментов для персонализации в масштабе.',
            timestamp: '2024-01-28T10:00:00Z',
            likes: 42,
            replies: []
          },
          {
            id: 3,
            user: { name: 'Алексей Смирнов', avatar: '🧑‍💼', role: 'Product Manager' },
            text: 'Интересно, но как планируете решать проблему холодного старта? Пока система не накопит данные о новом пользователе, персонализация будет ограничена.',
            timestamp: '2024-01-27T16:20:00Z',
            likes: 15,
            replies: [
              {
                id: 31,
                user: { name: 'Анна Смирнова', avatar: '👩‍🎓', role: 'Author' },
                text: 'Отличный вопрос! Планируем начальный опросник + анализ первых активностей. Также будем использовать collaborative filtering на основе похожих пользователей.',
                timestamp: '2024-01-27T17:45:00Z',
                likes: 12
              }
            ]
          },
          {
            id: 4,
            user: { name: 'Ольга Петрова', avatar: '👩‍💻', role: 'Frontend Developer' },
            text: 'Готова присоединиться к команде! Есть опыт разработки образовательных платформ. Напишите, если нужна помощь.',
            timestamp: '2024-01-27T14:10:00Z',
            likes: 31,
            replies: []
          },
          {
            id: 5,
            user: { name: 'Игорь Волков', avatar: '👨‍🔬', role: 'Data Scientist' },
            text: 'Рекомендую посмотреть на работы по intelligent tutoring systems и knowledge tracing. Много готовых исследований и алгоритмов.',
            timestamp: '2024-01-26T11:30:00Z',
            likes: 19,
            replies: []
          }
        ]

        setIdea(mockIdea)
        setComments(mockComments)
        setIsLiked(mockIdea.votes.userVote === 'up')
        setVoteType(mockIdea.votes.userVote)
        setLikesCount(mockIdea.likes)
        setViewsCount(mockIdea.views)
      } catch (error) {
        console.error('Error fetching idea:', error)
        showNotification('Ошибка загрузки идеи', 'error')
        navigate('/ideas')
      } finally {
        setLoading(false)
      }
    }

    fetchIdea()
    
    // Increment view count
    const incrementViews = async () => {
      // API call to increment views
      setViewsCount(prev => prev + 1)
    }
    incrementViews()
  }, [id, showNotification, navigate])

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'long',
      year: 'numeric'
    })
  }

  // Format time ago
  const formatTimeAgo = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffTime = Math.abs(now - date)
    const diffMinutes = Math.floor(diffTime / (1000 * 60))
    const diffHours = Math.floor(diffTime / (1000 * 60 * 60))
    const diffDays = Math.floor(diffTime / (1000 * 60 * 60 * 24))
    
    if (diffMinutes < 60) return `${diffMinutes} мин назад`
    if (diffHours < 24) return `${diffHours} ч назад`
    if (diffDays < 7) return `${diffDays} дней назад`
    return formatDate(dateString)
  }

  // Toggle like
  const toggleLike = () => {
    if (voteType === 'up') {
      setVoteType(null)
      setLikesCount(prev => prev - 1)
    } else {
      if (voteType === 'down') {
        setLikesCount(prev => prev + 2) // Remove downvote and add upvote
      } else {
        setLikesCount(prev => prev + 1)
      }
      setVoteType('up')
    }
    setIsLiked(!isLiked)
  }

  // Toggle save
  const toggleSave = () => {
    setIsSaved(!isSaved)
    showNotification(
      isSaved ? 'Удалено из сохраненных' : 'Добавлено в сохраненные',
      'success'
    )
  }

  // Handle vote
  const handleVote = (type) => {
    if (voteType === type) {
      setVoteType(null)
      if (type === 'up') {
        setLikesCount(prev => prev - 1)
      }
    } else {
      if (voteType === 'up' && type === 'down') {
        setLikesCount(prev => prev - 1)
      } else if (voteType === 'down' && type === 'up') {
        setLikesCount(prev => prev + 1)
      } else if (type === 'up') {
        setLikesCount(prev => prev + 1)
      }
      setVoteType(type)
    }
  }

  // Add comment
  const handleAddComment = () => {
    if (!newComment.trim()) return

    const comment = {
      id: comments.length + 1,
      user: { 
        name: user?.name || 'Вы', 
        avatar: user?.avatar || '👤',
        role: user?.role || 'User'
      },
      text: newComment,
      timestamp: new Date().toISOString(),
      likes: 0,
      replies: []
    }

    setComments([comment, ...comments])
    setNewComment('')
    showNotification('Комментарий добавлен', 'success')
  }

  // Delete idea
  const handleDelete = () => {
    if (window.confirm('Вы уверены, что хотите удалить эту идею?')) {
      showNotification('Идея удалена', 'success')
      navigate('/ideas')
    }
  }

  // Convert to project
  const handleConvertToProject = () => {
    navigate(`/projects/new?ideaId=${idea.id}`)
  }

  // Get status info
  const getStatusInfo = (status) => {
    switch (status) {
      case 'open':
        return {
          label: 'Открыта',
          color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200',
          icon: CheckCircleIcon
        }
      case 'in-progress':
        return {
          label: 'В разработке',
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200',
          icon: ClockIcon
        }
      case 'completed':
        return {
          label: 'Реализована',
          color: 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200',
          icon: CheckCircleIcon
        }
      case 'closed':
        return {
          label: 'Закрыта',
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
          icon: XCircleIcon
        }
      default:
        return {
          label: 'Неизвестно',
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200',
          icon: ClockIcon
        }
    }
  }

  // Get stage info
  const getStageInfo = (stage) => {
    switch (stage) {
      case 'concept':
        return { label: 'Концепт', color: 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200' }
      case 'prototype':
        return { label: 'Прототип', color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200' }
      case 'mvp':
        return { label: 'MVP', color: 'bg-indigo-100 text-indigo-800 dark:bg-indigo-900 dark:text-indigo-200' }
      case 'production':
        return { label: 'Продакшн', color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200' }
      default:
        return { label: 'Неизвестно', color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200' }
    }
  }

  // Get difficulty color
  const getDifficultyColor = (difficulty) => {
    switch (difficulty) {
      case 'easy':
        return 'text-green-600 dark:text-green-400'
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'hard':
        return 'text-red-600 dark:text-red-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка идеи...</p>
        </div>
      </div>
    )
  }

  if (!idea) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <LightBulbIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Идея не найдена
          </h3>
          <Link
            to="/ideas"
            className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Вернуться к списку идей
          </Link>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusInfo(idea.status)
  const stageInfo = getStageInfo(idea.stage)
  const StatusIcon = statusInfo.icon

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Back button */}
          <Link
            to="/ideas"
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Назад к идеям
          </Link>

          {/* Idea header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-3">
                {idea.trending && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-orange-100 dark:bg-orange-900 text-orange-800 dark:text-orange-200 rounded-full text-xs font-medium">
                    <FireIconSolid className="w-4 h-4" />
                    Trending
                  </div>
                )}
                {idea.featured && (
                  <div className="flex items-center gap-1 px-2 py-1 bg-yellow-100 dark:bg-yellow-900 text-yellow-800 dark:text-yellow-200 rounded-full text-xs font-medium">
                    <StarIconSolid className="w-4 h-4" />
                    Featured
                  </div>
                )}
              </div>
              
              <h1 className="text-3xl font-bold text-gray-900 dark:text-white mb-3">
                {idea.title}
              </h1>
              
              <p className="text-lg text-gray-600 dark:text-gray-400 mb-4">
                {idea.description}
              </p>

              <div className="flex items-center gap-4 flex-wrap">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                  <StatusIcon className="w-4 h-4" />
                  {statusInfo.label}
                </span>
                <span className={`px-3 py-1 rounded-full text-sm font-medium ${stageInfo.color}`}>
                  {stageInfo.label}
                </span>
                <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm font-medium">
                  {idea.category}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400">
                  Опубликовано {formatDate(idea.createdAt)}
                </span>
              </div>

              {/* Stats */}
              <div className="flex items-center gap-6 mt-4">
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <EyeIcon className="w-5 h-5" />
                  <span className="font-semibold">{viewsCount.toLocaleString()}</span>
                  <span className="text-sm">просмотров</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <HeartIcon className="w-5 h-5" />
                  <span className="font-semibold">{likesCount}</span>
                  <span className="text-sm">голосов</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <ChatBubbleLeftIcon className="w-5 h-5" />
                  <span className="font-semibold">{comments.length}</span>
                  <span className="text-sm">комментариев</span>
                </div>
                <div className="flex items-center gap-2 text-gray-600 dark:text-gray-400">
                  <BookmarkIcon className="w-5 h-5" />
                  <span className="font-semibold">{idea.saves}</span>
                  <span className="text-sm">сохранений</span>
                </div>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={toggleSave}
                className={`p-2 rounded-lg transition-colors ${
                  isSaved
                    ? 'bg-indigo-100 dark:bg-indigo-900 text-indigo-600 dark:text-indigo-400'
                    : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700'
                }`}
                title="Сохранить"
              >
                {isSaved ? (
                  <BookmarkIconSolid className="w-5 h-5" />
                ) : (
                  <BookmarkIcon className="w-5 h-5" />
                )}
              </button>
              <button
                onClick={() => setShowShareModal(true)}
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title="Поделиться"
              >
                <ShareIcon className="w-5 h-5" />
              </button>
              {user?.id === idea.author.id && (
                <>
                  <Link
                    to={`/ideas/${idea.id}/edit`}
                    className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                    title="Редактировать"
                  >
                    <PencilIcon className="w-5 h-5" />
                  </Link>
                  <button
                    onClick={handleDelete}
                    className="p-2 text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                    title="Удалить"
                  >
                    <TrashIcon className="w-5 h-5" />
                  </button>
                </>
              )}
              <button
                onClick={() => setShowReportModal(true)}
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title="Пожаловаться"
              >
                <FlagIcon className="w-5 h-5" />
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Author section */}
      <div className="bg-gradient-to-r from-indigo-500 to-purple-600 text-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex items-center justify-between flex-wrap gap-4">
            <div className="flex items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-white/20 backdrop-blur-sm flex items-center justify-center text-3xl border-2 border-white/50">
                {idea.author.avatar}
              </div>
              <div>
                <Link
                  to={`/profile/${idea.author.id}`}
                  className="text-xl font-bold hover:underline"
                >
                  {idea.author.name}
                </Link>
                <p className="text-sm opacity-90 mt-1">{idea.author.bio}</p>
                <div className="flex items-center gap-4 mt-2 text-sm">
                  <span>{idea.author.projects} проектов</span>
                  <span>{idea.author.ideas} идей</span>
                  <span>{idea.author.followers} подписчиков</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <button className="px-4 py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors font-medium backdrop-blur-sm">
                Подписаться
              </button>
              <button className="px-4 py-2 bg-white text-indigo-600 hover:bg-gray-100 rounded-lg transition-colors font-medium">
                Написать
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 sticky top-0 z-10">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 overflow-x-auto">
            {[
              { id: 'overview', label: 'Обзор', icon: DocumentTextIcon },
              { id: 'comments', label: 'Комментарии', icon: ChatBubbleLeftIcon, badge: comments.length },
              { id: 'similar', label: 'Похожие идеи', icon: LightBulbIconOutline, badge: idea.similarIdeas.length },
              { id: 'analysis', label: 'AI Анализ', icon: SparklesIcon }
            ].map((tab) => {
              const Icon = tab.icon
              return (
                <button
                  key={tab.id}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center gap-2 px-4 py-4 border-b-2 transition-colors whitespace-nowrap ${
                    activeTab === tab.id
                      ? 'border-indigo-600 text-indigo-600 dark:text-indigo-400'
                      : 'border-transparent text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{tab.label}</span>
                  {tab.badge !== undefined && (
                    <span className={`px-2 py-0.5 rounded-full text-xs font-semibold ${
                      activeTab === tab.id
                        ? 'bg-indigo-100 text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200'
                        : 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300'
                    }`}>
                      {tab.badge}
                    </span>
                  )}
                </button>
              )
            })}
          </div>
        </div>
      </div>

      {/* Content */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Main content */}
          <div className="lg:col-span-2 space-y-6">
            {/* Overview Tab */}
            {activeTab === 'overview' && (
              <>
                {/* Full content */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <div className="prose dark:prose-invert max-w-none">
                    {idea.fullContent.split('\n').map((paragraph, index) => {
                      if (paragraph.trim().startsWith('##')) {
                        return (
                          <h2 key={index} className="text-2xl font-bold text-gray-900 dark:text-white mt-8 mb-4 flex items-center gap-2">
                            <SparklesIcon className="w-6 h-6 text-indigo-600" />
                            {paragraph.replace('##', '').trim()}
                          </h2>
                        )
                      }
                      if (paragraph.trim().startsWith('-')) {
                        return (
                          <li key={index} className="text-gray-600 dark:text-gray-400 ml-6 mb-2">
                            {paragraph.replace('-', '').trim()}
                          </li>
                        )
                      }
                      if (paragraph.trim().startsWith('**')) {
                        const match = paragraph.match(/\*\*(.*?)\*\*:\s*(.*)/)
                        if (match) {
                          return (
                            <p key={index} className="text-gray-700 dark:text-gray-300 mb-3">
                              <strong className="text-indigo-600 dark:text-indigo-400">{match[1]}:</strong> {match[2]}
                            </p>
                          )
                        }
                      }
                      if (paragraph.trim()) {
                        return (
                          <p key={index} className="text-gray-600 dark:text-gray-400 mb-4">
                            {paragraph}
                          </p>
                        )
                      }
                      return null
                    })}
                  </div>
                </div>

                {/* Milestones */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <FlagIcon className="w-6 h-6 text-indigo-600" />
                    Дорожная карта
                  </h3>
                  <div className="space-y-4">
                    {idea.milestones.map((milestone, index) => (
                      <div key={milestone.id} className="flex items-start gap-4">
                        <div className="flex-shrink-0">
                          <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                            milestone.status === 'completed'
                              ? 'bg-green-100 dark:bg-green-900'
                              : milestone.status === 'in-progress'
                              ? 'bg-blue-100 dark:bg-blue-900'
                              : 'bg-gray-100 dark:bg-gray-700'
                          }`}>
                            {milestone.status === 'completed' ? (
                              <CheckCircleIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                            ) : milestone.status === 'in-progress' ? (
                              <ClockIcon className="w-5 h-5 text-blue-600 dark:text-blue-400" />
                            ) : (
                              <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                                {index + 1}
                              </span>
                            )}
                          </div>
                        </div>
                        <div className="flex-1">
                          <div className="flex items-center justify-between">
                            <h4 className="font-semibold text-gray-900 dark:text-white">
                              {milestone.title}
                            </h4>
                            <span className="text-sm text-gray-600 dark:text-gray-400">
                              {milestone.duration}
                            </span>
                          </div>
                          {milestone.status === 'completed' && (
                            <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                              ✓ Завершено
                            </p>
                          )}
                          {milestone.status === 'in-progress' && (
                            <p className="text-sm text-blue-600 dark:text-blue-400 mt-1">
                              ⏳ В процессе
                            </p>
                          )}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Attachments */}
                {idea.attachments.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <PhotoIcon className="w-6 h-6 text-indigo-600" />
                      Прикрепленные файлы
                    </h3>
                    <div className="space-y-3">
                      {idea.attachments.map((file) => (
                        <a
                          key={file.id}
                          href={file.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
                        >
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                              <PhotoIcon className="w-5 h-5 text-white" />
                            </div>
                            <div>
                              <div className="font-medium text-gray-900 dark:text-white group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                                {file.name}
                              </div>
                              <div className="text-sm text-gray-500 dark:text-gray-400">
                                {file.size}
                              </div>
                            </div>
                          </div>
                          <LinkIcon className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}

                {/* Links */}
                {idea.links.length > 0 && (
                  <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                    <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                      <LinkIcon className="w-6 h-6 text-indigo-600" />
                      Полезные ссылки
                    </h3>
                    <div className="space-y-3">
                      {idea.links.map((link) => (
                        <a
                          key={link.id}
                          href={link.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
                        >
                          <span className="text-gray-900 dark:text-white font-medium group-hover:text-indigo-600 dark:group-hover:text-indigo-400">
                            {link.title}
                          </span>
                          <LinkIcon className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                        </a>
                      ))}
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Comments Tab */}
            {activeTab === 'comments' && (
              <div className="space-y-6">
                {/* Add comment */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Оставить комментарий
                  </h3>
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Поделитесь своим мнением, идеями или предложениями..."
                    rows="4"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                  />
                  <div className="mt-3 flex justify-end">
                    <button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      <PaperAirplaneIcon className="w-5 h-5" />
                      Опубликовать
                    </button>
                  </div>
                </div>

                {/* Comments list */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Все комментарии ({comments.length})
                  </h3>
                  <div className="space-y-6">
                    {comments.map((comment) => (
                      <div key={comment.id} className="border-b border-gray-200 dark:border-gray-700 last:border-0 pb-6 last:pb-0">
                        <div className="flex gap-4">
                          <div className="flex-shrink-0">
                            <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg">
                              {comment.user.avatar}
                            </div>
                          </div>
                          <div className="flex-1">
                            <div className="flex items-center gap-2 mb-2">
                              <span className="font-semibold text-gray-900 dark:text-white">
                                {comment.user.name}
                              </span>
                              <span className="px-2 py-0.5 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded text-xs font-medium">
                                {comment.user.role}
                              </span>
                              <span className="text-sm text-gray-500 dark:text-gray-400">
                                {formatTimeAgo(comment.timestamp)}
                              </span>
                            </div>
                            <p className="text-gray-700 dark:text-gray-300 mb-3">
                              {comment.text}
                            </p>
                            <div className="flex items-center gap-4">
                              <button className="flex items-center gap-1 text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
                                <HandThumbUpIcon className="w-4 h-4" />
                                <span>{comment.likes}</span>
                              </button>
                              <button className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
                                Ответить
                              </button>
                            </div>

                            {/* Replies */}
                            {comment.replies && comment.replies.length > 0 && (
                              <div className="mt-4 pl-6 space-y-4 border-l-2 border-gray-200 dark:border-gray-700">
                                {comment.replies.map((reply) => (
                                  <div key={reply.id} className="flex gap-3">
                                    <div className="flex-shrink-0">
                                      <div className="w-8 h-8 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white text-sm">
                                        {reply.user.avatar}
                                      </div>
                                    </div>
                                    <div className="flex-1">
                                      <div className="flex items-center gap-2 mb-1">
                                        <span className="font-semibold text-gray-900 dark:text-white text-sm">
                                          {reply.user.name}
                                        </span>
                                        {reply.user.role === 'Author' && (
                                          <span className="px-2 py-0.5 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded text-xs font-medium">
                                            Автор
                                          </span>
                                        )}
                                        <span className="text-xs text-gray-500 dark:text-gray-400">
                                          {formatTimeAgo(reply.timestamp)}
                                        </span>
                                      </div>
                                      <p className="text-sm text-gray-700 dark:text-gray-300 mb-2">
                                        {reply.text}
                                      </p>
                                      <button className="flex items-center gap-1 text-xs text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
                                        <HandThumbUpIcon className="w-3 h-3" />
                                        <span>{reply.likes}</span>
                                      </button>
                                    </div>
                                  </div>
                                ))}
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Similar Ideas Tab */}
            {activeTab === 'similar' && (
              <div className="space-y-6">
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6">
                    Похожие идеи
                  </h3>
                  <div className="space-y-4">
                    {idea.similarIdeas.map((similarIdea) => (
                      <Link
                        key={similarIdea.id}
                        to={`/ideas/${similarIdea.id}`}
                        className="block p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-start justify-between mb-2">
                          <h4 className="font-semibold text-gray-900 dark:text-white flex-1 hover:text-indigo-600 dark:hover:text-indigo-400">
                            {similarIdea.title}
                          </h4>
                          <span className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded text-xs font-medium ml-2">
                            {similarIdea.similarity}% схожесть
                          </span>
                        </div>
                        <div className="flex items-center justify-between text-sm text-gray-600 dark:text-gray-400">
                          <span>Автор: {similarIdea.author}</span>
                          <div className="flex items-center gap-1">
                            <HeartIcon className="w-4 h-4" />
                            <span>{similarIdea.likes}</span>
                          </div>
                        </div>
                      </Link>
                    ))}
                  </div>
                </div>

                <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-xl shadow-md p-6 text-white">
                  <div className="flex items-start gap-3 mb-4">
                    <LightBulbIconOutline className="w-6 h-6 flex-shrink-0" />
                    <div>
                      <h4 className="font-bold mb-2">Совет</h4>
                      <p className="text-sm opacity-90">
                        Изучите похожие идеи, чтобы найти возможности для сотрудничества или уникальные преимущества вашего проекта.
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* AI Analysis Tab */}
            {activeTab === 'analysis' && (
              <div className="space-y-6">
                {/* Scores */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-6 flex items-center gap-2">
                    <SparklesIcon className="w-6 h-6 text-indigo-600" />
                    AI Оценка проекта
                  </h3>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center p-4 bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg text-white">
                      <div className="text-3xl font-bold mb-1">
                        {idea.aiAnalysis.feasibilityScore}
                      </div>
                      <div className="text-sm opacity-90">Реализуемость</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg text-white">
                      <div className="text-3xl font-bold mb-1">
                        {idea.aiAnalysis.marketPotential}
                      </div>
                      <div className="text-sm opacity-90">Рыночный потенциал</div>
                    </div>
                    <div className="text-center p-4 bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg text-white">
                      <div className="text-3xl font-bold mb-1">
                        {idea.aiAnalysis.innovationScore}
                      </div>
                      <div className="text-sm opacity-90">Инновационность</div>
                    </div>
                  </div>
                </div>

                {/* Recommendations */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <CheckCircleIcon className="w-6 h-6 text-green-600" />
                    Рекомендации
                  </h3>
                  <div className="space-y-3">
                    {idea.aiAnalysis.recommendations.map((recommendation, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-green-50 dark:bg-green-900/20 rounded-lg">
                        <CheckCircleIcon className="w-5 h-5 text-green-600 dark:text-green-400 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-700 dark:text-gray-300">{recommendation}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Risks */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <ExclamationTriangleIcon className="w-6 h-6 text-yellow-600" />
                    Риски
                  </h3>
                  <div className="space-y-3">
                    {idea.aiAnalysis.risks.map((risk, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-yellow-50 dark:bg-yellow-900/20 rounded-lg">
                        <ExclamationTriangleIcon className="w-5 h-5 text-yellow-600 dark:text-yellow-400 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-700 dark:text-gray-300">{risk}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Opportunities */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                    <ArrowTrendingUpIcon className="w-6 h-6 text-blue-600" />
                    Возможности
                  </h3>
                  <div className="space-y-3">
                    {idea.aiAnalysis.opportunities.map((opportunity, index) => (
                      <div key={index} className="flex items-start gap-3 p-3 bg-blue-50 dark:bg-blue-900/20 rounded-lg">
                        <ArrowTrendingUpIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                        <p className="text-gray-700 dark:text-gray-300">{opportunity}</p>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Competition Level */}
                <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                  <h3 className="text-xl font-bold text-gray-900 dark:text-white mb-4">
                    Уровень конкуренции
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="flex-1">
                      <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-4">
                        <div
                          className={`h-4 rounded-full ${
                            idea.aiAnalysis.competitionLevel === 'high'
                              ? 'bg-red-500'
                              : idea.aiAnalysis.competitionLevel === 'medium'
                              ? 'bg-yellow-500'
                              : 'bg-green-500'
                          }`}
                          style={{
                            width:
                              idea.aiAnalysis.competitionLevel === 'high'
                                ? '80%'
                                : idea.aiAnalysis.competitionLevel === 'medium'
                                ? '50%'
                                : '20%'
                          }}
                        />
                      </div>
                    </div>
                    <span className="text-lg font-semibold text-gray-900 dark:text-white capitalize">
                      {idea.aiAnalysis.competitionLevel === 'high'
                        ? 'Высокий'
                        : idea.aiAnalysis.competitionLevel === 'medium'
                        ? 'Средний'
                        : 'Низкий'}
                    </span>
                  </div>
                </div>
              </div>
            )}
          </div>

          {/* Sidebar */}
          <div className="space-y-6">
            {/* Vote section */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 sticky top-24">
              <div className="text-center mb-4">
                <div className="text-3xl font-bold text-gray-900 dark:text-white mb-1">
                  {likesCount}
                </div>
                <div className="text-sm text-gray-600 dark:text-gray-400">
                  голосов
                </div>
              </div>
              <div className="flex items-center gap-3">
                <button
                  onClick={() => handleVote('up')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
                    voteType === 'up'
                      ? 'bg-green-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-green-50 dark:hover:bg-green-900/20'
                  }`}
                >
                  <HandThumbUpIcon className="w-5 h-5" />
                  За
                </button>
                <button
                  onClick={() => handleVote('down')}
                  className={`flex-1 flex items-center justify-center gap-2 py-3 rounded-lg font-medium transition-colors ${
                    voteType === 'down'
                      ? 'bg-red-600 text-white'
                      : 'bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 hover:bg-red-50 dark:hover:bg-red-900/20'
                  }`}
                >
                  <HandThumbDownIcon className="w-5 h-5" />
                  Против
                </button>
              </div>
              
              <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700">
                <button
                  onClick={handleConvertToProject}
                  className="w-full flex items-center justify-center gap-2 py-3 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors font-medium"
                >
                  <RocketLaunchIcon className="w-5 h-5" />
                  Реализовать идею
                </button>
              </div>
            </div>

            {/* Quick info */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Быстрая информация
              </h3>
              <div className="space-y-3">
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Сложность</span>
                  <span className={`font-semibold ${getDifficultyColor(idea.difficulty)}`}>
                    {idea.difficulty === 'easy'
                      ? 'Легко'
                      : idea.difficulty === 'medium'
                      ? 'Средне'
                      : 'Сложно'}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Время</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {idea.estimatedTime}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Бюджет</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {idea.requiredBudget}
                  </span>
                </div>
                <div className="flex items-center justify-between text-sm">
                  <span className="text-gray-600 dark:text-gray-400">Команда</span>
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {idea.teamSize}
                  </span>
                </div>
              </div>
            </div>

            {/* Required skills */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Требуемые навыки
              </h3>
              <div className="space-y-3">
                {idea.requiredSkills.map((skill, index) => (
                  <div key={index} className="p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                    <div className="flex items-center justify-between mb-1">
                      <span className="font-medium text-gray-900 dark:text-white">
                        {skill.name}
                      </span>
                      <span className="text-sm text-gray-600 dark:text-gray-400">
                        x{skill.count}
                      </span>
                    </div>
                    <span className={`text-xs px-2 py-1 rounded ${
                      skill.level === 'Senior'
                        ? 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300'
                        : skill.level === 'Middle'
                        ? 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300'
                        : 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300'
                    }`}>
                      {skill.level}
                    </span>
                  </div>
                ))}
              </div>
            </div>

            {/* Tags */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                <TagIcon className="w-5 h-5" />
                Теги
              </h3>
              <div className="flex flex-wrap gap-2">
                {idea.tags.map((tag) => (
                  <Link
                    key={tag}
                    to={`/ideas?tag=${tag}`}
                    className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm font-medium hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors"
                  >
                    #{tag}
                  </Link>
                ))}
              </div>
            </div>

            {/* Collaboration */}
            {idea.collaboration.lookingForTeam && (
              <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-xl shadow-md p-6 text-white">
                <div className="flex items-center gap-2 mb-3">
                  <UserGroupIcon className="w-6 h-6" />
                  <h3 className="text-lg font-bold">Ищем команду</h3>
                </div>
                <p className="text-sm opacity-90 mb-4">
                  Открыты позиции: {idea.collaboration.openPositions.join(', ')}
                </p>
                <div className="mb-4">
                  <div className="text-2xl font-bold">{idea.collaboration.interestedUsers}</div>
                  <div className="text-sm opacity-90">человек заинтересовано</div>
                </div>
                <button className="w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors font-medium backdrop-blur-sm">
                  Присоединиться
                </button>
              </div>
            )}

            {/* Author skills */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Навыки автора
              </h3>
              <div className="flex flex-wrap gap-2">
                {idea.author.skills.map((skill) => (
                  <span
                    key={skill}
                    className="px-3 py-1 bg-purple-100 dark:bg-purple-900 text-purple-800 dark:text-purple-200 rounded-full text-sm font-medium"
                  >
                    {skill}
                  </span>
                ))}
              </div>
            </div>

            {/* Share */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                Поделиться идеей
              </h3>
              <div className="grid grid-cols-2 gap-2">
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    showNotification('Ссылка скопирована', 'success')
                  }}
                  className="flex items-center justify-center gap-2 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium"
                >
                  <LinkIcon className="w-4 h-4" />
                  Копировать
                </button>
                <button className="flex items-center justify-center gap-2 px-3 py-2 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-lg hover:bg-blue-200 dark:hover:bg-blue-800 transition-colors text-sm font-medium">
                  <span>📱</span>
                  Telegram
                </button>
                <button className="flex items-center justify-center gap-2 px-3 py-2 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-lg hover:bg-green-200 dark:hover:bg-green-800 transition-colors text-sm font-medium">
                  <span>💬</span>
                  WhatsApp
                </button>
                <button className="flex items-center justify-center gap-2 px-3 py-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors text-sm font-medium">
                  <span>✉️</span>
                  Email
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Report Modal */}
      {showReportModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <FlagIcon className="w-6 h-6 text-red-600" />
                  Пожаловаться
                </h3>
                <button
                  onClick={() => setShowReportModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <p className="text-gray-600 dark:text-gray-400">
                Выберите причину жалобы:
              </p>
              <div className="space-y-2">
                {[
                  'Спам или реклама',
                  'Оскорбительный контент',
                  'Нарушение авторских прав',
                  'Недостоверная информация',
                  'Другое'
                ].map((reason) => (
                  <label
                    key={reason}
                    className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg cursor-pointer hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors"
                  >
                    <input
                      type="radio"
                      name="report-reason"
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    <span className="text-gray-900 dark:text-white">{reason}</span>
                  </label>
                ))}
              </div>
              <textarea
                placeholder="Дополнительная информация (опционально)"
                rows="3"
                className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
              />
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
              <button
                onClick={() => setShowReportModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={() => {
                  showNotification('Жалоба отправлена на рассмотрение', 'success')
                  setShowReportModal(false)
                }}
                className="px-4 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 transition-colors"
              >
                Отправить жалобу
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Share Modal */}
      {showShareModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white flex items-center gap-2">
                  <ShareIcon className="w-6 h-6 text-indigo-600" />
                  Поделиться идеей
                </h3>
                <button
                  onClick={() => setShowShareModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div className="flex items-center gap-3 p-3 bg-gray-50 dark:bg-gray-700 rounded-lg">
                <input
                  type="text"
                  value={window.location.href}
                  readOnly
                  className="flex-1 bg-transparent border-none outline-none text-gray-900 dark:text-white text-sm"
                />
                <button
                  onClick={() => {
                    navigator.clipboard.writeText(window.location.href)
                    showNotification('Ссылка скопирована', 'success')
                  }}
                  className="px-3 py-1 bg-indigo-600 text-white rounded text-sm font-medium hover:bg-indigo-700 transition-colors"
                >
                  Копировать
                </button>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <button className="flex flex-col items-center gap-2 p-4 bg-blue-50 dark:bg-blue-900/20 rounded-lg hover:bg-blue-100 dark:hover:bg-blue-900/30 transition-colors">
                  <div className="w-12 h-12 bg-blue-500 rounded-full flex items-center justify-center text-2xl">
                    📱
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    Telegram
                  </span>
                </button>
                <button className="flex flex-col items-center gap-2 p-4 bg-green-50 dark:bg-green-900/20 rounded-lg hover:bg-green-100 dark:hover:bg-green-900/30 transition-colors">
                  <div className="w-12 h-12 bg-green-500 rounded-full flex items-center justify-center text-2xl">
                    💬
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    WhatsApp
                  </span>
                </button>
                <button className="flex flex-col items-center gap-2 p-4 bg-red-50 dark:bg-red-900/20 rounded-lg hover:bg-red-100 dark:hover:bg-red-900/30 transition-colors">
                  <div className="w-12 h-12 bg-red-500 rounded-full flex items-center justify-center text-2xl">
                    ✉️
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    Email
                  </span>
                </button>
                <button className="flex flex-col items-center gap-2 p-4 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors">
                  <div className="w-12 h-12 bg-gray-500 rounded-full flex items-center justify-center text-2xl">
                    🔗
                  </div>
                  <span className="text-sm font-medium text-gray-900 dark:text-white">
                    Ещё
                  </span>
                </button>
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex justify-end">
              <button
                onClick={() => setShowShareModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Закрыть
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}