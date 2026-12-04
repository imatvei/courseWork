import { useState } from 'react'
import { Link } from 'react-router-dom'
import { 
  HeartIcon, 
  ChatBubbleLeftIcon, 
  EyeIcon,
  SparklesIcon,
  TrashIcon,
  PencilIcon,
  ShareIcon,
  BookmarkIcon
} from '@heroicons/react/24/outline'
import { 
  HeartIcon as HeartSolidIcon,
  BookmarkIcon as BookmarkSolidIcon
} from '@heroicons/react/24/solid'

export default function IdeaCard({ idea, onLike, onDelete, onEdit, onBookmark }) {
  const [isLiked, setIsLiked] = useState(idea.is_liked || false)
  const [isBookmarked, setIsBookmarked] = useState(idea.is_bookmarked || false)
  const [likesCount, setLikesCount] = useState(idea.likes_count || 0)
  const [showActions, setShowActions] = useState(false)

  // Обработка лайка
  const handleLike = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    const newLikedState = !isLiked
    setIsLiked(newLikedState)
    setLikesCount(prev => newLikedState ? prev + 1 : prev - 1)
    
    if (onLike) {
      await onLike(idea.idea_id)
    }
  }

  // Обработка закладки
  const handleBookmark = async (e) => {
    e.preventDefault()
    e.stopPropagation()
    
    setIsBookmarked(!isBookmarked)
    
    if (onBookmark) {
      await onBookmark(idea.idea_id)
    }
  }

  // Форматирование даты
  const formatDate = (dateString) => {
    const date = new Date(dateString)
    const now = new Date()
    const diffInSeconds = Math.floor((now - date) / 1000)
    
    if (diffInSeconds < 60) return 'только что'
    if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} мин. назад`
    if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} ч. назад`
    if (diffInSeconds < 604800) return `${Math.floor(diffInSeconds / 86400)} дн. назад`
    
    return date.toLocaleDateString('ru-RU', { 
      day: 'numeric', 
      month: 'short',
      year: date.getFullYear() !== now.getFullYear() ? 'numeric' : undefined
    })
  }

  // Получение цвета статуса
  const getStatusColor = (status) => {
    const colors = {
      'draft': 'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300',
      'active': 'bg-blue-100 text-blue-800 dark:bg-blue-900 dark:text-blue-300',
      'in_progress': 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900 dark:text-yellow-300',
      'completed': 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-300',
      'archived': 'bg-gray-100 text-gray-600 dark:bg-gray-700 dark:text-gray-400'
    }
    return colors[status] || colors.draft
  }

  // Получение текста статуса
  const getStatusText = (status) => {
    const texts = {
      'draft': 'Черновик',
      'active': 'Активна',
      'in_progress': 'В работе',
      'completed': 'Завершена',
      'archived': 'Архив'
    }
    return texts[status] || status
  }

  return (
    <Link 
      to={`/ideas/${idea.idea_id}`}
      className="block"
      onMouseEnter={() => setShowActions(true)}
      onMouseLeave={() => setShowActions(false)}
    >
      <div className="card hover-lift group relative bg-white dark:bg-gray-800 rounded-lg border border-gray-200 dark:border-gray-700 overflow-hidden transition-all duration-300">
        {/* Header */}
        <div className="p-6 pb-4">
          <div className="flex items-start justify-between gap-4 mb-3">
            <div className="flex-1 min-w-0">
              <h3 className="text-lg font-semibold text-gray-900 dark:text-white mb-2 line-clamp-2 group-hover:text-indigo-600 dark:group-hover:text-indigo-400 transition-colors">
                {idea.title}
              </h3>
              
              {/* Статус и AI бейдж */}
              <div className="flex items-center gap-2 flex-wrap">
                <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${getStatusColor(idea.status)}`}>
                  {getStatusText(idea.status)}
                </span>
                
                {idea.is_ai_generated && (
                  <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-purple-100 text-purple-800 dark:bg-purple-900 dark:text-purple-300">
                    <SparklesIcon className="w-3 h-3" />
                    AI
                  </span>
                )}
                
                {idea.category && (
                  <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-indigo-50 text-indigo-700 dark:bg-indigo-900/30 dark:text-indigo-400">
                    {idea.category}
                  </span>
                )}
              </div>
            </div>

            {/* Быстрые действия */}
            <div className={`flex gap-1 transition-opacity duration-200 ${showActions ? 'opacity-100' : 'opacity-0 group-hover:opacity-100'}`}>
              <button
                onClick={handleBookmark}
                className="p-2 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
                title={isBookmarked ? 'Удалить из закладок' : 'Добавить в закладки'}
              >
                {isBookmarked ? (
                  <BookmarkSolidIcon className="w-5 h-5 text-yellow-500" />
                ) : (
                  <BookmarkIcon className="w-5 h-5 text-gray-400" />
                )}
              </button>
            </div>
          </div>

          {/* Description */}
          <p className="text-sm text-gray-600 dark:text-gray-400 line-clamp-3 mb-4">
            {idea.description}
          </p>

          {/* Tags */}
          {idea.tags && idea.tags.length > 0 && (
            <div className="flex flex-wrap gap-2 mb-4">
              {idea.tags.slice(0, 4).map((tag, index) => (
                <span
                  key={index}
                  className="inline-flex items-center px-2 py-1 rounded text-xs font-medium bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300"
                >
                  #{tag}
                </span>
              ))}
              {idea.tags.length > 4 && (
                <span className="inline-flex items-center px-2 py-1 rounded text-xs font-medium text-gray-500 dark:text-gray-400">
                  +{idea.tags.length - 4}
                </span>
              )}
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="px-6 py-3 bg-gray-50 dark:bg-gray-900/50 border-t border-gray-200 dark:border-gray-700">
          <div className="flex items-center justify-between text-sm">
            {/* Левая часть - статистика */}
            <div className="flex items-center gap-4">
              <button
                onClick={handleLike}
                className={`flex items-center gap-1.5 transition-colors ${
                  isLiked 
                    ? 'text-red-600 dark:text-red-400' 
                    : 'text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400'
                }`}
              >
                {isLiked ? (
                  <HeartSolidIcon className="w-5 h-5" />
                ) : (
                  <HeartIcon className="w-5 h-5" />
                )}
                <span className="font-medium">{likesCount}</span>
              </button>

              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <ChatBubbleLeftIcon className="w-5 h-5" />
                <span>{idea.comments_count || 0}</span>
              </div>

              <div className="flex items-center gap-1.5 text-gray-600 dark:text-gray-400">
                <EyeIcon className="w-5 h-5" />
                <span>{idea.views_count || 0}</span>
              </div>
            </div>

            {/* Правая часть - автор и дата */}
            <div className="flex items-center gap-3 text-xs text-gray-500 dark:text-gray-400">
              {idea.author && (
                <div className="flex items-center gap-2">
                  {idea.author.avatar ? (
                    <img 
                      src={idea.author.avatar} 
                      alt={idea.author.name}
                      className="w-6 h-6 rounded-full"
                    />
                  ) : (
                    <div className="w-6 h-6 rounded-full bg-indigo-600 flex items-center justify-center text-white text-xs font-medium">
                      {idea.author.name?.charAt(0).toUpperCase()}
                    </div>
                  )}
                  <span className="font-medium">{idea.author.name}</span>
                </div>
              )}
              
              <span>•</span>
              <time dateTime={idea.created_at}>
                {formatDate(idea.created_at)}
              </time>
            </div>
          </div>
        </div>

        {/* Действия для владельца */}
        {idea.can_edit && showActions && (
          <div className="absolute top-4 right-4 flex gap-1 bg-white dark:bg-gray-800 rounded-lg shadow-lg border border-gray-200 dark:border-gray-700 p-1">
            {onEdit && (
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  onEdit(idea)
                }}
                className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
                title="Редактировать"
              >
                <PencilIcon className="w-4 h-4" />
              </button>
            )}
            
            <button
              onClick={(e) => {
                e.preventDefault()
                e.stopPropagation()
                // Share functionality
              }}
              className="p-2 rounded hover:bg-gray-100 dark:hover:bg-gray-700 text-gray-700 dark:text-gray-300 transition-colors"
              title="Поделиться"
            >
              <ShareIcon className="w-4 h-4" />
            </button>

            {onDelete && (
              <button
                onClick={(e) => {
                  e.preventDefault()
                  e.stopPropagation()
                  if (confirm('Вы уверены, что хотите удалить эту идею?')) {
                    onDelete(idea.idea_id)
                  }
                }}
                className="p-2 rounded hover:bg-red-100 dark:hover:bg-red-900/30 text-red-600 dark:text-red-400 transition-colors"
                title="Удалить"
              >
                <TrashIcon className="w-4 h-4" />
              </button>
            )}
          </div>
        )}
      </div>
    </Link>
  )
}