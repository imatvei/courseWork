import { useState, useEffect } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import {
  ArrowLeftIcon,
  RocketLaunchIcon,
  PencilIcon,
  TrashIcon,
  ShareIcon,
  StarIcon,
  CheckCircleIcon,
  ClockIcon,
  ExclamationTriangleIcon,
  CalendarIcon,
  UserGroupIcon,
  ChartBarIcon,
  DocumentTextIcon,
  PlusIcon,
  EllipsisVerticalIcon,
  ChatBubbleLeftIcon,
  PaperClipIcon,
  FlagIcon,
  BellIcon,
  CurrencyDollarIcon,
  TagIcon,
  LinkIcon,
  PhotoIcon,
  VideoCameraIcon,
  DocumentIcon,
  XMarkIcon,
  CheckIcon,
  ArrowPathIcon,
  SparklesIcon,
  LightBulbIcon
} from '@heroicons/react/24/outline'
import {
  StarIcon as StarIconSolid,
  HeartIcon as HeartIconSolid
} from '@heroicons/react/24/solid'

export default function ProjectDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { user } = useAuth()
  const { showNotification } = useNotification()

  const [project, setProject] = useState(null)
  const [loading, setLoading] = useState(true)
  const [activeTab, setActiveTab] = useState('overview') // overview, tasks, team, files, activity
  const [showTaskModal, setShowTaskModal] = useState(false)
  const [showMemberModal, setShowMemberModal] = useState(false)
  const [newTask, setNewTask] = useState({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '' })
  const [newComment, setNewComment] = useState('')
  const [editingTask, setEditingTask] = useState(null)

  // Fetch project data
  useEffect(() => {
    const fetchProject = async () => {
      try {
        setLoading(true)
        
        // Mock data - replace with actual API call
        await new Promise(resolve => setTimeout(resolve, 1000))
        
        const mockProject = {
          id: parseInt(id),
          title: 'AI Task Manager',
          description: 'Интеллектуальный менеджер задач с автоматическим приоритизированием и AI-помощником для оптимизации рабочего процесса',
          fullDescription: `
            ## О проекте
            AI Task Manager - это инновационное решение для управления задачами, которое использует искусственный интеллект для автоматического приоритизирования, категоризации и распределения задач между членами команды.

            ## Ключевые возможности
            - Автоматическая приоритизация задач на основе дедлайнов и зависимостей
            - AI-помощник для формирования задач из естественного языка
            - Интеллектуальные напоминания и прогнозирование рисков
            - Интеграция с популярными инструментами (Slack, Jira, Trello)
            - Детальная аналитика производительности команды

            ## Технологический стек
            - Frontend: React, TypeScript, Tailwind CSS
            - Backend: Node.js, Express, PostgreSQL
            - AI/ML: Python, TensorFlow, OpenAI API
            - Infrastructure: Docker, Kubernetes, AWS
          `,
          status: 'active',
          progress: 65,
          category: 'Productivity',
          budget: 50000,
          spent: 32500,
          deadline: '2024-03-15',
          startDate: '2024-01-10',
          createdAt: '2024-01-10',
          isFavorite: true,
          owner: {
            id: 1,
            name: 'Иван Иванов',
            email: 'ivan@example.com',
            avatar: '👨‍💼',
            role: 'Project Manager'
          },
          team: [
            { id: 1, name: 'Иван Иванов', email: 'ivan@example.com', avatar: '👨‍💼', role: 'Project Manager', status: 'active' },
            { id: 2, name: 'Мария Смирнова', email: 'maria@example.com', avatar: '👩‍💻', role: 'Frontend Developer', status: 'active' },
            { id: 3, name: 'Алексей Петров', email: 'alexey@example.com', avatar: '👨‍🔬', role: 'AI Engineer', status: 'active' },
            { id: 4, name: 'Ольга Козлова', email: 'olga@example.com', avatar: '👩‍🎨', role: 'UI/UX Designer', status: 'busy' },
            { id: 5, name: 'Дмитрий Лебедев', email: 'dmitry@example.com', avatar: '👨‍💼', role: 'Backend Developer', status: 'active' }
          ],
          tasks: [
            {
              id: 1,
              title: 'Разработка API для AI модуля',
              description: 'Создать RESTful API для интеграции AI функционала',
              status: 'completed',
              priority: 'high',
              assignee: { id: 3, name: 'Алексей Петров', avatar: '👨‍🔬' },
              dueDate: '2024-02-01',
              completedDate: '2024-01-30',
              tags: ['backend', 'ai']
            },
            {
              id: 2,
              title: 'Дизайн главной страницы',
              description: 'Создать макеты главной страницы и дашборда',
              status: 'in-progress',
              priority: 'high',
              assignee: { id: 4, name: 'Ольга Козлова', avatar: '👩‍🎨' },
              dueDate: '2024-02-10',
              tags: ['design', 'ui']
            },
            {
              id: 3,
              title: 'Настройка CI/CD pipeline',
              description: 'Настроить автоматический деплой на AWS',
              status: 'in-progress',
              priority: 'medium',
              assignee: { id: 5, name: 'Дмитрий Лебедев', avatar: '👨‍💼' },
              dueDate: '2024-02-15',
              tags: ['devops', 'infrastructure']
            },
            {
              id: 4,
              title: 'Реализация системы нотификаций',
              description: 'Добавить push-уведомления и email рассылку',
              status: 'todo',
              priority: 'medium',
              assignee: { id: 2, name: 'Мария Смирнова', avatar: '👩‍💻' },
              dueDate: '2024-02-20',
              tags: ['frontend', 'notifications']
            },
            {
              id: 5,
              title: 'Интеграция с Slack',
              description: 'Разработать интеграцию со Slack для уведомлений',
              status: 'todo',
              priority: 'low',
              assignee: null,
              dueDate: '2024-02-25',
              tags: ['integration']
            }
          ],
          milestones: [
            { id: 1, title: 'MVP запущен', date: '2024-01-20', completed: true },
            { id: 2, title: 'Beta тестирование', date: '2024-02-15', completed: false },
            { id: 3, title: 'Публичный релиз', date: '2024-03-15', completed: false }
          ],
          tags: ['AI', 'Productivity', 'SaaS', 'Task Management'],
          links: [
            { id: 1, title: 'GitHub Repository', url: 'https://github.com/example/ai-task-manager', type: 'github' },
            { id: 2, title: 'Figma Design', url: 'https://figma.com/file/example', type: 'figma' },
            { id: 3, title: 'Documentation', url: 'https://docs.example.com', type: 'docs' }
          ],
          files: [
            { id: 1, name: 'Project Brief.pdf', size: '2.4 MB', type: 'pdf', uploadedBy: 'Иван И.', uploadedAt: '2024-01-10' },
            { id: 2, name: 'Wireframes.fig', size: '8.1 MB', type: 'figma', uploadedBy: 'Ольга К.', uploadedAt: '2024-01-15' },
            { id: 3, name: 'Tech Stack.docx', size: '156 KB', type: 'doc', uploadedBy: 'Дмитрий Л.', uploadedAt: '2024-01-12' },
            { id: 4, name: 'Demo Video.mp4', size: '45.2 MB', type: 'video', uploadedBy: 'Мария С.', uploadedAt: '2024-01-25' }
          ],
          activity: [
            {
              id: 1,
              type: 'task_completed',
              user: { name: 'Алексей Петров', avatar: '👨‍🔬' },
              message: 'завершил задачу "Разработка API для AI модуля"',
              timestamp: '2024-01-30T14:30:00Z'
            },
            {
              id: 2,
              type: 'comment',
              user: { name: 'Мария Смирнова', avatar: '👩‍💻' },
              message: 'оставила комментарий к задаче "Дизайн главной страницы"',
              timestamp: '2024-01-30T10:15:00Z'
            },
            {
              id: 3,
              type: 'member_added',
              user: { name: 'Иван Иванов', avatar: '👨‍💼' },
              message: 'добавил в команду Дмитрия Лебедева',
              timestamp: '2024-01-29T16:45:00Z'
            },
            {
              id: 4,
              type: 'milestone',
              user: { name: 'Иван Иванов', avatar: '👨‍💼' },
              message: 'достигнут milestone "MVP запущен"',
              timestamp: '2024-01-20T12:00:00Z'
            },
            {
              id: 5,
              type: 'file_uploaded',
              user: { name: 'Ольга Козлова', avatar: '👩‍🎨' },
              message: 'загрузила файл "Wireframes.fig"',
              timestamp: '2024-01-15T09:30:00Z'
            }
          ],
          comments: [
            {
              id: 1,
              user: { name: 'Мария Смирнова', avatar: '👩‍💻' },
              text: 'Отличный прогресс! Дизайн главной страницы почти готов. Осталось согласовать цветовую схему.',
              timestamp: '2024-01-30T10:15:00Z',
              likes: 3
            },
            {
              id: 2,
              user: { name: 'Алексей Петров', avatar: '👨‍🔬' },
              text: 'AI модуль работает как часы! Можем начинать интеграцию с фронтендом.',
              timestamp: '2024-01-30T14:45:00Z',
              likes: 5
            }
          ]
        }
        
        setProject(mockProject)
      } catch (error) {
        console.error('Error fetching project:', error)
        showNotification('Ошибка загрузки проекта', 'error')
        navigate('/projects')
      } finally {
        setLoading(false)
      }
    }

    fetchProject()
  }, [id, showNotification, navigate])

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

  // Get task status info
  const getTaskStatusInfo = (status) => {
    switch (status) {
      case 'completed':
        return {
          label: 'Завершено',
          color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
        }
      case 'in-progress':
        return {
          label: 'В работе',
          color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
        }
      case 'todo':
        return {
          label: 'К выполнению',
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
      default:
        return {
          label: 'Неизвестно',
          color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
        }
    }
  }

  // Get priority color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'high':
        return 'text-red-600 dark:text-red-400'
      case 'medium':
        return 'text-yellow-600 dark:text-yellow-400'
      case 'low':
        return 'text-green-600 dark:text-green-400'
      default:
        return 'text-gray-600 dark:text-gray-400'
    }
  }

  // Format date
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    return date.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'short',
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
  const toggleFavorite = () => {
    setProject(prev => ({ ...prev, isFavorite: !prev.isFavorite }))
    showNotification(project.isFavorite ? 'Удалено из избранного' : 'Добавлено в избранное', 'success')
  }

  // Delete project
  const handleDelete = () => {
    if (window.confirm('Вы уверены, что хотите удалить этот проект?')) {
      showNotification('Проект удалён', 'success')
      navigate('/projects')
    }
  }

  // Add task
  const handleAddTask = () => {
    if (!newTask.title.trim()) {
      showNotification('Введите название задачи', 'error')
      return
    }

    const task = {
      id: project.tasks.length + 1,
      ...newTask,
      status: 'todo',
      assignee: newTask.assignee ? project.team.find(m => m.id === parseInt(newTask.assignee)) : null,
      tags: []
    }

    setProject(prev => ({
      ...prev,
      tasks: [...prev.tasks, task]
    }))

    setNewTask({ title: '', description: '', assignee: '', priority: 'medium', dueDate: '' })
    setShowTaskModal(false)
    showNotification('Задача создана', 'success')
  }

  // Update task status
  const updateTaskStatus = (taskId, newStatus) => {
    setProject(prev => ({
      ...prev,
      tasks: prev.tasks.map(task =>
        task.id === taskId ? { ...task, status: newStatus } : task
      )
    }))
    showNotification('Статус задачи обновлён', 'success')
  }

  // Delete task
  const deleteTask = (taskId) => {
    if (window.confirm('Удалить задачу?')) {
      setProject(prev => ({
        ...prev,
        tasks: prev.tasks.filter(task => task.id !== taskId)
      }))
      showNotification('Задача удалена', 'success')
    }
  }

  // Add comment
  const handleAddComment = () => {
    if (!newComment.trim()) return

    const comment = {
      id: project.comments.length + 1,
      user: { name: user?.name || 'Вы', avatar: '👤' },
      text: newComment,
      timestamp: new Date().toISOString(),
      likes: 0
    }

    setProject(prev => ({
      ...prev,
      comments: [comment, ...prev.comments]
    }))

    setNewComment('')
    showNotification('Комментарий добавлен', 'success')
  }

  // Get file icon
  const getFileIcon = (type) => {
    switch (type) {
      case 'pdf':
      case 'doc':
        return DocumentIcon
      case 'video':
        return VideoCameraIcon
      case 'figma':
      case 'image':
        return PhotoIcon
      default:
        return DocumentIcon
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600 dark:text-gray-400">Загрузка проекта...</p>
        </div>
      </div>
    )
  }

  if (!project) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-gray-50 dark:bg-gray-900">
        <div className="text-center">
          <RocketLaunchIcon className="w-16 h-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
            Проект не найден
          </h3>
          <Link
            to="/projects"
            className="text-indigo-600 hover:text-indigo-700 dark:text-indigo-400"
          >
            Вернуться к списку проектов
          </Link>
        </div>
      </div>
    )
  }

  const statusInfo = getStatusInfo(project.status)
  const StatusIcon = statusInfo.icon
  const deadline = getDaysUntilDeadline(project.deadline)
  const budgetPercentage = (project.spent / project.budget) * 100
  const tasksCompleted = project.tasks.filter(t => t.status === 'completed').length
  const tasksTotal = project.tasks.length

  return (
    <div className="min-h-screen bg-gray-50 dark:bg-gray-900">
      {/* Header */}
      <div className="bg-white dark:bg-gray-800 shadow">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          {/* Back button */}
          <Link
            to="/projects"
            className="inline-flex items-center gap-2 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white mb-4 transition-colors"
          >
            <ArrowLeftIcon className="w-5 h-5" />
            Назад к проектам
          </Link>

          {/* Project header */}
          <div className="flex items-start justify-between gap-4">
            <div className="flex-1">
              <div className="flex items-center gap-3 mb-2">
                <h1 className="text-3xl font-bold text-gray-900 dark:text-white">
                  {project.title}
                </h1>
                <button
                  onClick={toggleFavorite}
                  className="text-gray-400 hover:text-yellow-500 transition-colors"
                >
                  {project.isFavorite ? (
                    <StarIconSolid className="w-6 h-6 text-yellow-500" />
                  ) : (
                    <StarIcon className="w-6 h-6" />
                  )}
                </button>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-4">
                {project.description}
              </p>
              <div className="flex items-center gap-3 flex-wrap">
                <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-medium ${statusInfo.color}`}>
                  <StatusIcon className="w-4 h-4" />
                  {statusInfo.label}
                </span>
                <span className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm font-medium">
                  {project.category}
                </span>
                <span className="text-sm text-gray-600 dark:text-gray-400 flex items-center gap-1">
                  <CalendarIcon className="w-4 h-4" />
                  Дедлайн: <span className={`font-semibold ${deadline.color}`}>{formatDate(project.deadline)}</span>
                </span>
              </div>
            </div>

            {/* Action buttons */}
            <div className="flex items-center gap-2">
              <button
                onClick={() => showNotification('Функция в разработке', 'info')}
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title="Уведомления"
              >
                <BellIcon className="w-5 h-5" />
              </button>
              <button
                onClick={() => showNotification('Ссылка скопирована', 'success')}
                className="p-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                title="Поделиться"
              >
                <ShareIcon className="w-5 h-5" />
              </button>
              <Link
                to={`/projects/${project.id}/edit`}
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
            </div>
          </div>

          {/* Progress section */}
          <div className="mt-6 grid grid-cols-1 md:grid-cols-4 gap-4">
            {/* Overall Progress */}
            <div className="bg-gradient-to-br from-blue-500 to-indigo-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90 mb-1">Общий прогресс</div>
              <div className="text-3xl font-bold">{project.progress}%</div>
              <div className="mt-2 w-full bg-white/20 rounded-full h-2">
                <div
                  className="bg-white rounded-full h-2 transition-all duration-500"
                  style={{ width: `${project.progress}%` }}
                />
              </div>
            </div>

            {/* Tasks */}
            <div className="bg-gradient-to-br from-green-500 to-emerald-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90 mb-1">Задачи</div>
              <div className="text-3xl font-bold">{tasksCompleted}/{tasksTotal}</div>
              <div className="text-sm mt-1 opacity-90">
                {Math.round((tasksCompleted / tasksTotal) * 100)}% завершено
              </div>
            </div>

            {/* Budget */}
            <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90 mb-1">Бюджет</div>
              <div className="text-2xl font-bold">{project.spent.toLocaleString('ru-RU')} ₽</div>
              <div className="text-sm mt-1 opacity-90">
                из {project.budget.toLocaleString('ru-RU')} ₽ ({Math.round(budgetPercentage)}%)
              </div>
            </div>

            {/* Team */}
            <div className="bg-gradient-to-br from-orange-500 to-red-600 rounded-lg p-4 text-white">
              <div className="text-sm opacity-90 mb-1">Команда</div>
              <div className="text-3xl font-bold">{project.team.length}</div>
              <div className="flex items-center -space-x-2 mt-2">
                {project.team.slice(0, 4).map((member) => (
                  <div
                    key={member.id}
                    className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-sm border-2 border-orange-500"
                    title={member.name}
                  >
                    {member.avatar}
                  </div>
                ))}
                {project.team.length > 4 && (
                  <div className="w-8 h-8 rounded-full bg-white flex items-center justify-center text-xs font-semibold text-orange-600 border-2 border-orange-500">
                    +{project.team.length - 4}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Tabs */}
      <div className="bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center gap-8 overflow-x-auto">
            {[
              { id: 'overview', label: 'Обзор', icon: ChartBarIcon },
              { id: 'tasks', label: 'Задачи', icon: CheckCircleIcon, badge: tasksTotal },
              { id: 'team', label: 'Команда', icon: UserGroupIcon, badge: project.team.length },
              { id: 'files', label: 'Файлы', icon: PaperClipIcon, badge: project.files.length },
              { id: 'activity', label: 'Активность', icon: ClockIcon }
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
        {/* Overview Tab */}
        {activeTab === 'overview' && (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            {/* Main content */}
            <div className="lg:col-span-2 space-y-6">
              {/* Description */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <DocumentTextIcon className="w-6 h-6 text-indigo-600" />
                  Описание проекта
                </h2>
                <div className="prose dark:prose-invert max-w-none">
                  {project.fullDescription.split('\n').map((paragraph, index) => {
                    if (paragraph.trim().startsWith('##')) {
                      return (
                        <h3 key={index} className="text-lg font-bold text-gray-900 dark:text-white mt-6 mb-3">
                          {paragraph.replace('##', '').trim()}
                        </h3>
                      )
                    }
                    if (paragraph.trim().startsWith('-')) {
                      return (
                        <li key={index} className="text-gray-600 dark:text-gray-400 ml-6">
                          {paragraph.replace('-', '').trim()}
                        </li>
                      )
                    }
                    if (paragraph.trim()) {
                      return (
                        <p key={index} className="text-gray-600 dark:text-gray-400 mb-3">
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
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <FlagIcon className="w-6 h-6 text-indigo-600" />
                  Основные вехи
                </h2>
                <div className="space-y-4">
                  {project.milestones.map((milestone, index) => (
                    <div key={milestone.id} className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className={`w-10 h-10 rounded-full flex items-center justify-center ${
                          milestone.completed
                            ? 'bg-green-100 dark:bg-green-900'
                            : 'bg-gray-100 dark:bg-gray-700'
                        }`}>
                          {milestone.completed ? (
                            <CheckIcon className="w-5 h-5 text-green-600 dark:text-green-400" />
                          ) : (
                            <span className="text-sm font-semibold text-gray-600 dark:text-gray-400">
                              {index + 1}
                            </span>
                          )}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center justify-between">
                          <h3 className={`font-semibold ${
                            milestone.completed
                              ? 'text-gray-900 dark:text-white'
                              : 'text-gray-600 dark:text-gray-400'
                          }`}>
                            {milestone.title}
                          </h3>
                          <span className="text-sm text-gray-500 dark:text-gray-400">
                            {formatDate(milestone.date)}
                          </span>
                        </div>
                        {milestone.completed && (
                          <p className="text-sm text-green-600 dark:text-green-400 mt-1">
                            ✓ Завершено
                          </p>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              {/* Links */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <LinkIcon className="w-6 h-6 text-indigo-600" />
                  Полезные ссылки
                </h2>
                <div className="space-y-3">
                  {project.links.map((link) => (
                    <a
                      key={link.id}
                      href={link.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="flex items-center justify-between p-3 bg-gray-50 dark:bg-gray-700 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-600 transition-colors group"
                    >
                      <div className="flex items-center gap-3">
                        <LinkIcon className="w-5 h-5 text-gray-400 group-hover:text-indigo-600 dark:group-hover:text-indigo-400" />
                        <span className="text-gray-900 dark:text-white font-medium">
                          {link.title}
                        </span>
                      </div>
                      <span className="text-sm text-gray-500 dark:text-gray-400">
                        {link.type}
                      </span>
                    </a>
                  ))}
                </div>
              </div>

              {/* Comments */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h2 className="text-xl font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <ChatBubbleLeftIcon className="w-6 h-6 text-indigo-600" />
                  Комментарии ({project.comments.length})
                </h2>

                {/* Add comment */}
                <div className="mb-6">
                  <textarea
                    value={newComment}
                    onChange={(e) => setNewComment(e.target.value)}
                    placeholder="Добавить комментарий..."
                    rows="3"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                  />
                  <div className="mt-2 flex justify-end">
                    <button
                      onClick={handleAddComment}
                      disabled={!newComment.trim()}
                      className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                    >
                      Отправить
                    </button>
                  </div>
                </div>

                {/* Comments list */}
                <div className="space-y-4">
                  {project.comments.map((comment) => (
                    <div key={comment.id} className="flex gap-3">
                      <div className="flex-shrink-0">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg">
                          {comment.user.avatar}
                        </div>
                      </div>
                      <div className="flex-1">
                        <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4">
                          <div className="flex items-center justify-between mb-2">
                            <span className="font-semibold text-gray-900 dark:text-white">
                              {comment.user.name}
                            </span>
                            <span className="text-sm text-gray-500 dark:text-gray-400">
                              {formatTimeAgo(comment.timestamp)}
                            </span>
                          </div>
                          <p className="text-gray-700 dark:text-gray-300">
                            {comment.text}
                          </p>
                        </div>
                        <div className="mt-2 flex items-center gap-4">
                          <button className="text-sm text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 flex items-center gap-1">
                            <HeartIconSolid className="w-4 h-4" />
                            {comment.likes}
                          </button>
                          <button className="text-sm text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400">
                            Ответить
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Sidebar */}
            <div className="space-y-6">
              {/* Project Owner */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Владелец проекта
                </h3>
                <div className="flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl">
                    {project.owner.avatar}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900 dark:text-white">
                      {project.owner.name}
                    </div>
                    <div className="text-sm text-gray-600 dark:text-gray-400">
                      {project.owner.role}
                    </div>
                  </div>
                </div>
              </div>

              {/* Quick Stats */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4">
                  Быстрая статистика
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Дата начала</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {formatDate(project.startDate)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Дедлайн</span>
                    <span className={`font-semibold ${deadline.color}`}>
                      {formatDate(project.deadline)}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Осталось дней</span>
                    <span className={`font-semibold ${deadline.color}`}>
                      {deadline.text}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Всего задач</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {tasksTotal}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Участников</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {project.team.length}
                    </span>
                  </div>
                </div>
              </div>

              {/* Tags */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <TagIcon className="w-5 h-5" />
                  Теги
                </h3>
                    <div className="flex flex-wrap gap-2">
                  {project.tags.map((tag) => (
                    <span
                      key={tag}
                      className="px-3 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-full text-sm font-medium"
                    >
                      #{tag}
                    </span>
                  ))}
                </div>
              </div>

              {/* Budget Details */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <h3 className="text-lg font-bold text-gray-900 dark:text-white mb-4 flex items-center gap-2">
                  <CurrencyDollarIcon className="w-5 h-5 text-green-600" />
                  Бюджет
                </h3>
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Общий бюджет</span>
                    <span className="font-semibold text-gray-900 dark:text-white">
                      {project.budget.toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Потрачено</span>
                    <span className="font-semibold text-orange-600 dark:text-orange-400">
                      {project.spent.toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <span className="text-gray-600 dark:text-gray-400">Осталось</span>
                    <span className="font-semibold text-green-600 dark:text-green-400">
                      {(project.budget - project.spent).toLocaleString('ru-RU')} ₽
                    </span>
                  </div>
                  <div className="pt-3 border-t border-gray-200 dark:border-gray-700">
                    <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-3">
                      <div
                        className={`h-3 rounded-full transition-all duration-500 ${
                          budgetPercentage >= 90 ? 'bg-red-500' :
                          budgetPercentage >= 70 ? 'bg-yellow-500' :
                          'bg-green-500'
                        }`}
                        style={{ width: `${Math.min(budgetPercentage, 100)}%` }}
                      />
                    </div>
                    <div className="text-center text-sm text-gray-600 dark:text-gray-400 mt-2">
                      {Math.round(budgetPercentage)}% использовано
                    </div>
                  </div>
                </div>
              </div>

              {/* AI Suggestions */}
              <div className="bg-gradient-to-br from-purple-500 to-pink-600 rounded-xl shadow-md p-6 text-white">
                <h3 className="text-lg font-bold mb-3 flex items-center gap-2">
                  <SparklesIcon className="w-5 h-5" />
                  AI Рекомендации
                </h3>
                <div className="space-y-3 text-sm">
                  <p className="opacity-90">
                    • Рекомендуем добавить еще 2 разработчика для соблюдения дедлайна
                  </p>
                  <p className="opacity-90">
                    • Задача "Настройка CI/CD" блокирует 3 другие задачи
                  </p>
                  <p className="opacity-90">
                    • Текущий темп позволит завершить проект на 5 дней раньше
                  </p>
                </div>
                <button className="mt-4 w-full py-2 bg-white/20 hover:bg-white/30 rounded-lg transition-colors text-sm font-medium">
                  Подробнее
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Tasks Tab */}
        {activeTab === 'tasks' && (
          <div className="space-y-6">
            {/* Add task button */}
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Задачи проекта
              </h2>
              <button
                onClick={() => setShowTaskModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
                Добавить задачу
              </button>
            </div>

            {/* Task filters */}
            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-4">
              <div className="flex items-center gap-4">
                <button className="px-4 py-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-800 dark:text-indigo-200 rounded-lg font-medium">
                  Все ({project.tasks.length})
                </button>
                <button className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                  К выполнению ({project.tasks.filter(t => t.status === 'todo').length})
                </button>
                <button className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                  В работе ({project.tasks.filter(t => t.status === 'in-progress').length})
                </button>
                <button className="px-4 py-2 text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg">
                  Завершено ({project.tasks.filter(t => t.status === 'completed').length})
                </button>
              </div>
            </div>

            {/* Tasks by status */}
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
              {/* To Do */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    К выполнению
                  </h3>
                  <span className="px-2 py-1 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-full text-sm font-semibold">
                    {project.tasks.filter(t => t.status === 'todo').length}
                  </span>
                </div>
                <div className="space-y-3">
                  {project.tasks.filter(t => t.status === 'todo').map((task) => (
                    <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} />
                  ))}
                  {project.tasks.filter(t => t.status === 'todo').length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Нет задач
                    </p>
                  )}
                </div>
              </div>

              {/* In Progress */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    В работе
                  </h3>
                  <span className="px-2 py-1 bg-blue-100 dark:bg-blue-900 text-blue-700 dark:text-blue-300 rounded-full text-sm font-semibold">
                    {project.tasks.filter(t => t.status === 'in-progress').length}
                  </span>
                </div>
                <div className="space-y-3">
                  {project.tasks.filter(t => t.status === 'in-progress').map((task) => (
                    <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} />
                  ))}
                  {project.tasks.filter(t => t.status === 'in-progress').length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Нет задач
                    </p>
                  )}
                </div>
              </div>

              {/* Completed */}
              <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-bold text-gray-900 dark:text-white">
                    Завершено
                  </h3>
                  <span className="px-2 py-1 bg-green-100 dark:bg-green-900 text-green-700 dark:text-green-300 rounded-full text-sm font-semibold">
                    {project.tasks.filter(t => t.status === 'completed').length}
                  </span>
                </div>
                <div className="space-y-3">
                  {project.tasks.filter(t => t.status === 'completed').map((task) => (
                    <TaskCard key={task.id} task={task} onStatusChange={updateTaskStatus} onDelete={deleteTask} />
                  ))}
                  {project.tasks.filter(t => t.status === 'completed').length === 0 && (
                    <p className="text-center text-gray-500 dark:text-gray-400 py-8">
                      Нет задач
                    </p>
                  )}
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Team Tab */}
        {activeTab === 'team' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Команда проекта
              </h2>
              <button
                onClick={() => setShowMemberModal(true)}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
                Пригласить участника
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {project.team.map((member) => (
                <div
                  key={member.id}
                  className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex items-start justify-between mb-4">
                    <div className="flex items-center gap-3">
                      <div className="w-12 h-12 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xl">
                        {member.avatar}
                      </div>
                      <div>
                        <h3 className="font-semibold text-gray-900 dark:text-white">
                          {member.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400">
                          {member.role}
                        </p>
                      </div>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-xs font-medium ${
                      member.status === 'active'
                        ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                        : 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-200'
                    }`}>
                      {member.status === 'active' ? 'Активен' : 'Занят'}
                    </span>
                  </div>
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>Email:</span>
                      <a href={`mailto:${member.email}`} className="text-indigo-600 dark:text-indigo-400 hover:underline">
                        {member.email}
                      </a>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600 dark:text-gray-400">
                      <span>Задач:</span>
                      <span className="font-semibold text-gray-900 dark:text-white">
                        {project.tasks.filter(t => t.assignee?.id === member.id).length}
                      </span>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-200 dark:border-gray-700 flex gap-2">
                    <button className="flex-1 px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors text-sm font-medium">
                      Профиль
                    </button>
                    <button className="flex-1 px-3 py-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors text-sm font-medium">
                      Сообщение
                    </button>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Files Tab */}
        {activeTab === 'files' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                Файлы проекта
              </h2>
              <button
                onClick={() => showNotification('Функция загрузки файлов в разработке', 'info')}
                className="flex items-center gap-2 px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                <PlusIcon className="w-5 h-5" />
                Загрузить файл
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {project.files.map((file) => {
                const FileIcon = getFileIcon(file.type)
                return (
                  <div
                    key={file.id}
                    className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6 hover:shadow-lg transition-shadow group"
                  >
                    <div className="flex items-start gap-4">
                      <div className="flex-shrink-0">
                        <div className="w-12 h-12 bg-gradient-to-br from-indigo-500 to-purple-600 rounded-lg flex items-center justify-center">
                          <FileIcon className="w-6 h-6 text-white" />
                        </div>
                      </div>
                      <div className="flex-1 min-w-0">
                        <h3 className="font-semibold text-gray-900 dark:text-white truncate group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                          {file.name}
                        </h3>
                        <p className="text-sm text-gray-600 dark:text-gray-400 mt-1">
                          {file.size}
                        </p>
                        <p className="text-xs text-gray-500 dark:text-gray-500 mt-2">
                          Загрузил {file.uploadedBy} • {formatDate(file.uploadedAt)}
                        </p>
                      </div>
                    </div>
                    <div className="mt-4 flex gap-2">
                      <button className="flex-1 px-3 py-2 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded-lg hover:bg-indigo-200 dark:hover:bg-indigo-800 transition-colors text-sm font-medium">
                        Скачать
                      </button>
                      <button className="px-3 py-2 bg-gray-100 dark:bg-gray-700 text-gray-700 dark:text-gray-300 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-colors">
                        <EllipsisVerticalIcon className="w-5 h-5" />
                      </button>
                    </div>
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Activity Tab */}
        {activeTab === 'activity' && (
          <div className="space-y-6">
            <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
              История активности
            </h2>

            <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md p-6">
              <div className="space-y-6">
                {project.activity.map((activity, index) => {
                  const isLast = index === project.activity.length - 1
                  return (
                    <div key={activity.id} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-lg flex-shrink-0">
                          {activity.user.avatar}
                        </div>
                        {!isLast && (
                          <div className="w-0.5 flex-1 bg-gray-200 dark:bg-gray-700 mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-start justify-between">
                          <div>
                            <p className="text-gray-900 dark:text-white">
                              <span className="font-semibold">{activity.user.name}</span>{' '}
                              <span className="text-gray-600 dark:text-gray-400">{activity.message}</span>
                            </p>
                            <p className="text-sm text-gray-500 dark:text-gray-500 mt-1">
                              {formatTimeAgo(activity.timestamp)}
                            </p>
                          </div>
                          <span className={`px-2 py-1 rounded-full text-xs font-medium flex-shrink-0 ${
                            activity.type === 'task_completed'
                              ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                              : activity.type === 'comment'
                              ? 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
                              : activity.type === 'milestone'
                              ? 'bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-200'
                              : 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
                          }`}>
                            {activity.type.replace('_', ' ')}
                          </span>
                        </div>
                      </div>
                    </div>
                  )
                })}
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Task Modal */}
      {showTaskModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Новая задача
                </h3>
                <button
                  onClick={() => setShowTaskModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Название задачи *
                </label>
                <input
                  type="text"
                  value={newTask.title}
                  onChange={(e) => setNewTask({ ...newTask, title: e.target.value })}
                  placeholder="Введите название задачи"
                 className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Описание
                </label>
                <textarea
                  value={newTask.description}
                  onChange={(e) => setNewTask({ ...newTask, description: e.target.value })}
                  placeholder="Опишите задачу подробнее"
                  rows="4"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Приоритет
                  </label>
                  <select
                    value={newTask.priority}
                    onChange={(e) => setNewTask({ ...newTask, priority: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="low">Низкий</option>
                    <option value="medium">Средний</option>
                    <option value="high">Высокий</option>
                  </select>
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Исполнитель
                  </label>
                  <select
                    value={newTask.assignee}
                    onChange={(e) => setNewTask({ ...newTask, assignee: e.target.value })}
                    className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                  >
                    <option value="">Не назначен</option>
                    {project.team.map((member) => (
                      <option key={member.id} value={member.id}>
                        {member.name} - {member.role}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Срок выполнения
                </label>
                <input
                  type="date"
                  value={newTask.dueDate}
                  onChange={(e) => setNewTask({ ...newTask, dueDate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
              <button
                onClick={() => setShowTaskModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={handleAddTask}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Создать задачу
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Member Modal */}
      {showMemberModal && (
        <div className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4">
          <div className="bg-white dark:bg-gray-800 rounded-xl shadow-2xl max-w-md w-full">
            <div className="p-6 border-b border-gray-200 dark:border-gray-700">
              <div className="flex items-center justify-between">
                <h3 className="text-2xl font-bold text-gray-900 dark:text-white">
                  Пригласить участника
                </h3>
                <button
                  onClick={() => setShowMemberModal(false)}
                  className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
                >
                  <XMarkIcon className="w-6 h-6" />
                </button>
              </div>
            </div>

            <div className="p-6 space-y-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Email адрес
                </label>
                <input
                  type="email"
                  placeholder="example@email.com"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Роль в проекте
                </label>
                <select className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white">
                  <option>Developer</option>
                  <option>Designer</option>
                  <option>Project Manager</option>
                  <option>QA Engineer</option>
                  <option>Business Analyst</option>
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                  Сообщение (опционально)
                </label>
                <textarea
                  placeholder="Добавьте персональное сообщение к приглашению"
                  rows="3"
                  className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
                />
              </div>
            </div>

            <div className="p-6 border-t border-gray-200 dark:border-gray-700 flex gap-3 justify-end">
              <button
                onClick={() => setShowMemberModal(false)}
                className="px-4 py-2 text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
              >
                Отмена
              </button>
              <button
                onClick={() => {
                  showNotification('Приглашение отправлено', 'success')
                  setShowMemberModal(false)
                }}
                className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
              >
                Отправить приглашение
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// Task Card Component
function TaskCard({ task, onStatusChange, onDelete }) {
  const [showMenu, setShowMenu] = useState(false)
  const statusInfo = getTaskStatusInfo(task.status)
  const priorityColor = getPriorityColor(task.priority)

  return (
    <div className="bg-gray-50 dark:bg-gray-700 rounded-lg p-4 hover:shadow-md transition-shadow border-l-4 border-indigo-600">
      <div className="flex items-start justify-between mb-2">
        <h4 className="font-semibold text-gray-900 dark:text-white flex-1 line-clamp-2">
          {task.title}
        </h4>
        <div className="relative ml-2">
          <button
            onClick={() => setShowMenu(!showMenu)}
            className="text-gray-400 hover:text-gray-600 dark:hover:text-gray-300"
          >
            <EllipsisVerticalIcon className="w-5 h-5" />
          </button>
          {showMenu && (
            <div className="absolute right-0 mt-2 w-48 bg-white dark:bg-gray-600 rounded-lg shadow-lg border border-gray-200 dark:border-gray-500 z-10">
              <button
                onClick={() => {
                  onStatusChange(task.id, 'todo')
                  setShowMenu(false)
                }}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500 rounded-t-lg"
              >
                <ClockIcon className="w-4 h-4" />
                К выполнению
              </button>
              <button
                onClick={() => {
                  onStatusChange(task.id, 'in-progress')
                  setShowMenu(false)
                }}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500"
              >
                <ArrowPathIcon className="w-4 h-4" />
                В работу
              </button>
              <button
                onClick={() => {
                  onStatusChange(task.id, 'completed')
                  setShowMenu(false)
                }}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-500"
              >
                <CheckCircleIcon className="w-4 h-4" />
                Завершить
              </button>
              <button
                onClick={() => {
                  onDelete(task.id)
                  setShowMenu(false)
                }}
                className="flex items-center gap-2 w-full px-4 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-b-lg"
              >
                <TrashIcon className="w-4 h-4" />
                Удалить
              </button>
            </div>
          )}
        </div>
      </div>

      {task.description && (
        <p className="text-sm text-gray-600 dark:text-gray-400 mb-3 line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center gap-2 flex-wrap mb-3">
        <span className={`px-2 py-1 rounded text-xs font-medium ${statusInfo.color}`}>
          {statusInfo.label}
        </span>
        <span className={`px-2 py-1 rounded text-xs font-medium ${priorityColor}`}>
          {task.priority === 'high' ? '🔴 Высокий' : task.priority === 'medium' ? '🟡 Средний' : '🟢 Низкий'}
        </span>
        {task.tags && task.tags.map((tag) => (
          <span
            key={tag}
            className="px-2 py-1 bg-indigo-100 dark:bg-indigo-900 text-indigo-700 dark:text-indigo-300 rounded text-xs"
          >
            #{tag}
          </span>
        ))}
      </div>

      <div className="flex items-center justify-between text-sm">
        {task.assignee ? (
          <div className="flex items-center gap-2">
            <div className="w-6 h-6 rounded-full bg-gradient-to-br from-indigo-500 to-purple-600 flex items-center justify-center text-white text-xs">
              {task.assignee.avatar}
            </div>
            <span className="text-gray-600 dark:text-gray-400">{task.assignee.name}</span>
          </div>
        ) : (
          <span className="text-gray-500 dark:text-gray-500 italic">Не назначен</span>
        )}
        {task.dueDate && (
          <span className="text-gray-500 dark:text-gray-400 flex items-center gap-1">
            <CalendarIcon className="w-4 h-4" />
            {new Date(task.dueDate).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
          </span>
        )}
      </div>
    </div>
  )
}

// Helper function for task status
function getTaskStatusInfo(status) {
  switch (status) {
    case 'completed':
      return {
        label: 'Завершено',
        color: 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
      }
    case 'in-progress':
      return {
        label: 'В работе',
        color: 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-200'
      }
    case 'todo':
      return {
        label: 'К выполнению',
        color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
      }
    default:
      return {
        label: 'Неизвестно',
        color: 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-200'
      }
  }
}

// Helper function for priority color
function getPriorityColor(priority) {
  switch (priority) {
    case 'high':
      return 'text-red-600 dark:text-red-400 bg-red-50 dark:bg-red-900/20'
    case 'medium':
      return 'text-yellow-600 dark:text-yellow-400 bg-yellow-50 dark:bg-yellow-900/20'
    case 'low':
      return 'text-green-600 dark:text-green-400 bg-green-50 dark:bg-green-900/20'
    default:
      return 'text-gray-600 dark:text-gray-400 bg-gray-50 dark:bg-gray-900/20'
  }
}