import { useState, useEffect } from 'react'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import { 
  ChatBubbleLeftIcon, 
  HeartIcon,
  TrashIcon,
  PencilIcon,
  FlagIcon
} from '@heroicons/react/24/outline'
import { HeartIcon as HeartSolidIcon } from '@heroicons/react/24/solid'
import LoadingSpinner from './LoadingSpinner'
import api from '../services/api'

export default function CommentSection({ entityType, entityId }) {
  const { user } = useAuth()
  const { showNotification } = useNotification()
  
  const [comments, setComments] = useState([])
  const [loading, setLoading] = useState(true)
  const [submitting, setSubmitting] = useState(false)
  const [newComment, setNewComment] = useState('')
  const [editingId, setEditingId] = useState(null)
  const [editingText, setEditingText] = useState('')
  const [replyingTo, setReplyingTo] = useState(null)
  const [replyText, setReplyText] = useState('')

  // Загрузка комментариев
  useEffect(() => {
    fetchComments()
  }, [entityType, entityId])

  const fetchComments = async () => {
    try {
      setLoading(true)
      const response = await api.get(`/${entityType}/${entityId}/comments`)
      setComments(response.data)
    } catch (error) {
      showNotification('Ошибка загрузки комментариев', 'error')
    } finally {
      setLoading(false)
    }
  }

  // Добавление комментария
  const handleSubmitComment = async (e) => {
    e.preventDefault()
    
    if (!newComment.trim()) {
      showNotification('Комментарий не может быть пустым', 'warning')
      return
    }

    try {
      setSubmitting(true)
      const response = await api.post(`/${entityType}/${entityId}/comments`, {
        content: newComment
      })
      
      setComments([response.data, ...comments])
      setNewComment('')
      showNotification('Комментарий добавлен', 'success')
    } catch (error) {
      showNotification('Ошибка добавления комментария', 'error')
    } finally {
      setSubmitting(false)
    }
  }

  // Ответ на комментарий
  const handleReply = async (commentId) => {
    if (!replyText.trim()) {
      showNotification('Ответ не может быть пустым', 'warning')
      return
    }

    try {
      const response = await api.post(`/${entityType}/${entityId}/comments`, {
        content: replyText,
        parent_id: commentId
      })
      
      // Обновляем список комментариев
      setComments(prev => 
        prev.map(comment => 
          comment.comment_id === commentId
            ? { ...comment, replies: [...(comment.replies || []), response.data] }
            : comment
        )
      )
      
      setReplyText('')
      setReplyingTo(null)
      showNotification('Ответ добавлен', 'success')
    } catch (error) {
      showNotification('Ошибка добавления ответа', 'error')
    }
  }

  // Редактирование комментария
  const handleEditComment = async (commentId) => {
    if (!editingText.trim()) {
      showNotification('Комментарий не может быть пустым', 'warning')
      return
    }

    try {
      const response = await api.put(`/comments/${commentId}`, {
        content: editingText
      })
      
      setComments(prev =>
        prev.map(comment =>
          comment.comment_id === commentId ? response.data : comment
        )
      )
      
      setEditingId(null)
      setEditingText('')
      showNotification('Комментарий обновлён', 'success')
    } catch (error) {
      showNotification('Ошибка обновления комментария', 'error')
    }
  }

  // Удаление комментария
  const handleDeleteComment = async (commentId) => {
    if (!confirm('Вы уверены, что хотите удалить этот комментарий?')) {
      return
    }

    try {
      await api.delete(`/comments/${commentId}`)
      setComments(prev => prev.filter(c => c.comment_id !== commentId))
      showNotification('Комментарий удалён', 'success')
    } catch (error) {
      showNotification('Ошибка удаления комментария', 'error')
    }
  }

  // Лайк комментария
  const handleLikeComment = async (commentId) => {
    try {
      await api.post(`/comments/${commentId}/like`)
      
      setComments(prev =>
        prev.map(comment =>
          comment.comment_id === commentId
            ? {
                ...comment,
                is_liked: !comment.is_liked,
                likes_count: comment.is_liked 
                  ? comment.likes_count - 1 
                  : comment.likes_count + 1
              }
            : comment
        )
      )
    } catch (error) {
      showNotification('Ошибка', 'error')
    }
  }

  // Жалоба на комментарий
  const handleReportComment = async (commentId) => {
    if (!confirm('Отправить жалобу на этот комментарий?')) {
      return
    }

    try {
      await api.post(`/comments/${commentId}/report`)
      showNotification('Жалоба отправлена', 'success')
    } catch (error) {
      showNotification('Ошибка отправки жалобы', 'error')
    }
  }

  if (loading) {
    return <LoadingSpinner />
  }

  return (
    <div className="space-y-6">
      {/* Заголовок */}
      <div className="flex items-center gap-3">
        <ChatBubbleLeftIcon className="w-6 h-6 text-gray-600 dark:text-gray-400" />
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white">
          Комментарии {comments.length > 0 && `(${comments.length})`}
        </h3>
      </div>

      {/* Форма добавления комментария */}
      {user ? (
        <form onSubmit={handleSubmitComment} className="space-y-3">
          <div className="flex gap-3">
            {/* Avatar */}
            <div className="flex-shrink-0">
              {user.avatar ? (
                <img 
                  src={user.avatar} 
                  alt={user.name}
                  className="w-10 h-10 rounded-full"
                />
              ) : (
                <div className="w-10 h-10 rounded-full bg-indigo-600 flex items-center justify-center text-white font-medium">
                  {user.name?.charAt(0).toUpperCase()}
                </div>
              )}
            </div>

            {/* Textarea */}
            <div className="flex-1">
              <textarea
                value={newComment}
                onChange={(e) => setNewComment(e.target.value)}
                placeholder="Написать комментарий..."
                rows={3}
                className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
              />
            </div>
          </div>

          {/* Кнопки */}
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setNewComment('')}
              className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
            >
              Отменить
            </button>
            <button
              type="submit"
              disabled={!newComment.trim() || submitting}
              className="px-4 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors"
            >
              {submitting ? 'Отправка...' : 'Комментировать'}
            </button>
          </div>
        </form>
      ) : (
        <div className="p-4 bg-gray-50 dark:bg-gray-800 rounded-lg text-center">
          <p className="text-gray-600 dark:text-gray-400">
            <a href="/login" className="text-indigo-600 hover:text-indigo-700 font-medium">
              Войдите
            </a>
            {' '}или{' '}
            <a href="/register" className="text-indigo-600 hover:text-indigo-700 font-medium">
              зарегистрируйтесь
            </a>
            , чтобы оставить комментарий
          </p>
        </div>
      )}

      {/* Список комментариев */}
      <div className="space-y-4">
        {comments.length === 0 ? (
          <div className="text-center py-12">
            <ChatBubbleLeftIcon className="w-12 h-12 text-gray-400 mx-auto mb-3" />
            <p className="text-gray-500 dark:text-gray-400">
              Пока нет комментариев. Будьте первым!
            </p>
          </div>
        ) : (
          comments.map(comment => (
            <Comment
              key={comment.comment_id}
              comment={comment}
              currentUser={user}
              editingId={editingId}
              editingText={editingText}
              replyingTo={replyingTo}
              replyText={replyText}
              onEdit={(id) => {
                setEditingId(id)
                setEditingText(comment.content)
              }}
              onCancelEdit={() => {
                setEditingId(null)
                setEditingText('')
              }}
              onSaveEdit={handleEditComment}
              onEditTextChange={setEditingText}
              onDelete={handleDeleteComment}
              onLike={handleLikeComment}
              onReply={(id) => {
                setReplyingTo(id)
                setReplyText('')
              }}
              onCancelReply={() => {
                setReplyingTo(null)
                setReplyText('')
              }}
              onReplyTextChange={setReplyText}
              onSaveReply={handleReply}
              onReport={handleReportComment}
            />
          ))
        )}
      </div>
    </div>
  )
}

// Компонент отдельного комментария
function Comment({
  comment,
  currentUser,
  editingId,
  editingText,
  replyingTo,
  replyText,
  onEdit,
  onCancelEdit,
  onSaveEdit,
  onEditTextChange,
  onDelete,
  onLike,
  onReply,
  onCancelReply,
  onReplyTextChange,
  onSaveReply,
  onReport
}) {
  const isEditing = editingId === comment.comment_id
  const isReplying = replyingTo === comment.comment_id
  const isOwner = currentUser?.user_id === comment.author?.user_id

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

  return (
    <div className="flex gap-3 group">
      {/* Avatar */}
      <div className="flex-shrink-0">
        {comment.author?.avatar ? (
          <img 
            src={comment.author.avatar} 
            alt={comment.author.name}
            className="w-10 h-10 rounded-full"
          />
        ) : (
          <div className="w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white font-medium">
            {comment.author?.name?.charAt(0).toUpperCase()}
          </div>
        )}
      </div>

      {/* Content */}
      <div className="flex-1 min-w-0">
        <div className="bg-gray-50 dark:bg-gray-800 rounded-lg px-4 py-3">
          {/* Header */}
          <div className="flex items-center justify-between mb-2">
            <div className="flex items-center gap-2">
              <span className="font-semibold text-gray-900 dark:text-white">
                {comment.author?.name || 'Deleted User'}
              </span>
              <span className="text-xs text-gray-500 dark:text-gray-400">
                {formatDate(comment.created_at)}
              </span>
              {comment.is_edited && (
                <span className="text-xs text-gray-400 dark:text-gray-500">
                  (отредактировано)
                </span>
              )}
            </div>

            {/* Actions Menu */}
            {currentUser && (
              <div className="flex items-center gap-1 opacity-0 group-hover:opacity-100 transition-opacity">
                {isOwner && (
                  <>
                    <button
                      onClick={() => onEdit(comment.comment_id)}
                      className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 rounded transition-colors"
                      title="Редактировать"
                    >
                      <PencilIcon className="w-4 h-4" />
                    </button>
                    <button
                      onClick={() => onDelete(comment.comment_id)}
                      className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400 rounded transition-colors"
                      title="Удалить"
                    >
                      <TrashIcon className="w-4 h-4" />
                    </button>
                  </>
                )}
                {!isOwner && (
                  <button
                    onClick={() => onReport(comment.comment_id)}
                    className="p-1.5 text-gray-600 dark:text-gray-400 hover:text-yellow-600 dark:hover:text-yellow-400 rounded transition-colors"
                    title="Пожаловаться"
                  >
                    <FlagIcon className="w-4 h-4" />
                  </button>
                )}
              </div>
            )}
          </div>

          {/* Content / Edit Form */}
          {isEditing ? (
            <div className="space-y-2">
              <textarea
                value={editingText}
                onChange={(e) => onEditTextChange(e.target.value)}
                rows={3}
                className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-700 text-gray-900 dark:text-white resize-none"
              />
              <div className="flex gap-2">
                <button
                  onClick={() => onSaveEdit(comment.comment_id)}
                  className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded transition-colors"
                >
                  Сохранить
                </button>
                <button
                  onClick={onCancelEdit}
                  className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
                >
                  Отменить
                </button>
              </div>
            </div>
          ) : (
            <p className="text-gray-800 dark:text-gray-200 whitespace-pre-wrap">
              {comment.content}
            </p>
          )}
        </div>

        {/* Actions */}
        {!isEditing && (
          <div className="flex items-center gap-4 mt-2 text-sm">
            <button
              onClick={() => onLike(comment.comment_id)}
              className={`flex items-center gap-1.5 transition-colors ${
                comment.is_liked
                  ? 'text-red-600 dark:text-red-400'
                  : 'text-gray-600 dark:text-gray-400 hover:text-red-600 dark:hover:text-red-400'
              }`}
            >
              {comment.is_liked ? (
                <HeartSolidIcon className="w-4 h-4" />
              ) : (
                <HeartIcon className="w-4 h-4" />
              )}
              <span className="font-medium">{comment.likes_count || 0}</span>
            </button>

            {currentUser && (
              <button
                onClick={() => onReply(comment.comment_id)}
                className="text-gray-600 dark:text-gray-400 hover:text-indigo-600 dark:hover:text-indigo-400 font-medium transition-colors"
              >
                Ответить
              </button>
            )}
          </div>
        )}

        {/* Reply Form */}
        {isReplying && (
          <div className="mt-3 space-y-2">
            <textarea
              value={replyText}
              onChange={(e) => onReplyTextChange(e.target.value)}
              placeholder="Написать ответ..."
              rows={2}
              className="w-full px-3 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-800 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
            />
            <div className="flex gap-2">
              <button
                onClick={() => onSaveReply(comment.comment_id)}
                className="px-3 py-1.5 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded transition-colors"
              >
                Ответить
              </button>
              <button
                onClick={onCancelReply}
                className="px-3 py-1.5 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded transition-colors"
              >
                Отменить
              </button>
            </div>
          </div>
        )}

        {/* Replies */}
        {comment.replies && comment.replies.length > 0 && (
          <div className="mt-4 space-y-4 pl-4 border-l-2 border-gray-200 dark:border-gray-700">
            {comment.replies.map(reply => (
              <Comment
                key={reply.comment_id}
                comment={reply}
                currentUser={currentUser}
                editingId={editingId}
                editingText={editingText}
                replyingTo={replyingTo}
                replyText={replyText}
                onEdit={onEdit}
                onCancelEdit={onCancelEdit}
                onSaveEdit={onSaveEdit}
                onEditTextChange={onEditTextChange}
                onDelete={onDelete}
                onLike={onLike}
                onReply={onReply}
                onCancelReply={onCancelReply}
                onReplyTextChange={onReplyTextChange}
                onSaveReply={onSaveReply}
                onReport={onReport}
              />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}