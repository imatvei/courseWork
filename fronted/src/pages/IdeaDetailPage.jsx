import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  ArrowUpIcon,
  ChatBubbleLeftIcon,
  EyeIcon,
  PaperAirplaneIcon,
} from '@heroicons/react/24/outline'
import { ideasAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import {
  IDEA_STATUS_LABELS,
  STATUS_COLORS,
  categoryLabel,
  formatDateTime,
} from '../utils/format'

export default function IdeaDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { success, error: notifyError } = useNotification()
  const [idea, setIdea] = useState(null)
  const [comments, setComments] = useState([])
  const [text, setText] = useState('')
  const [loading, setLoading] = useState(true)
  const [sending, setSending] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const [ideaData, commentData] = await Promise.all([
        ideasAPI.getById(id),
        ideasAPI.getComments(id).catch(() => []),
      ])
      setIdea(ideaData)
      setComments(Array.isArray(commentData) ? commentData : [])
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось загрузить идею')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleVote = async (voteType) => {
    try {
      await ideasAPI.vote(id, voteType)
      await load()
      success('Голос учтён')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось проголосовать')
    }
  }

  const handleComment = async (event) => {
    event.preventDefault()
    if (!text.trim()) return
    setSending(true)
    try {
      await ideasAPI.addComment(id, { text: text.trim() })
      setText('')
      const commentData = await ideasAPI.getComments(id)
      setComments(Array.isArray(commentData) ? commentData : [])
      setIdea((prev) => (prev ? { ...prev, comments_count: (prev.comments_count || 0) + 1 } : prev))
      success('Комментарий добавлен')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось добавить комментарий')
    } finally {
      setSending(false)
    }
  }

  if (loading) return <LoadingSpinner text="Загрузка идеи..." />
  if (!idea) return <p className="text-gray-500 dark:text-gray-400">Идея не найдена.</p>

  const analysis = idea.ai_analysis

  return (
    <div className="space-y-6">
      <Link to="/ideas" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400">
        <ArrowLeftIcon className="h-4 w-4" /> Назад к идеям
      </Link>

      <article className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="mb-3 flex flex-wrap items-center gap-2">
          <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs font-medium text-gray-600 dark:bg-gray-800 dark:text-gray-300">
            {categoryLabel(idea.category)}
          </span>
          <span className={`rounded-full px-2.5 py-0.5 text-xs font-medium ${STATUS_COLORS[idea.status] || ''}`}>
            {IDEA_STATUS_LABELS[idea.status] || idea.status}
          </span>
          <span className="text-xs text-gray-400">Создано {formatDateTime(idea.created_at)}</span>
        </div>

        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{idea.title}</h1>
        <p className="mt-3 whitespace-pre-line text-gray-700 dark:text-gray-300">{idea.description}</p>

        {idea.tags?.length > 0 && (
          <div className="mt-4 flex flex-wrap gap-2">
            {idea.tags.map((tag) => (
              <span key={tag} className="rounded bg-indigo-50 px-2 py-0.5 text-xs text-indigo-600 dark:bg-indigo-900/40 dark:text-indigo-300">
                #{tag}
              </span>
            ))}
          </div>
        )}

        {analysis && (analysis.advantages?.length || analysis.risks?.length) && (
          <div className="mt-5 grid gap-4 sm:grid-cols-2">
            {analysis.advantages?.length > 0 && (
              <div className="rounded-xl bg-emerald-50 p-4 dark:bg-emerald-900/20">
                <h3 className="mb-1 text-sm font-semibold text-emerald-700 dark:text-emerald-300">Преимущества</h3>
                <ul className="list-inside list-disc text-sm text-emerald-700 dark:text-emerald-200">
                  {analysis.advantages.map((a) => <li key={a}>{a}</li>)}
                </ul>
              </div>
            )}
            {analysis.risks?.length > 0 && (
              <div className="rounded-xl bg-amber-50 p-4 dark:bg-amber-900/20">
                <h3 className="mb-1 text-sm font-semibold text-amber-700 dark:text-amber-300">Риски</h3>
                <ul className="list-inside list-disc text-sm text-amber-700 dark:text-amber-200">
                  {analysis.risks.map((r) => <li key={r}>{r}</li>)}
                </ul>
              </div>
            )}
          </div>
        )}

        <div className="mt-6 flex items-center gap-4 border-t border-gray-100 pt-4 dark:border-gray-800">
          <button type="button" onClick={() => handleVote('upvote')} className="flex items-center gap-2 rounded-lg bg-indigo-50 px-3 py-2 text-sm font-medium text-indigo-700 hover:bg-indigo-100 dark:bg-indigo-900/40 dark:text-indigo-300">
            <ArrowUpIcon className="h-4 w-4" /> {idea.votes_count ?? 0}
          </button>
          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
            <ChatBubbleLeftIcon className="h-4 w-4" /> {idea.comments_count ?? 0}
          </span>
          <span className="flex items-center gap-1 text-sm text-gray-500 dark:text-gray-400">
            <EyeIcon className="h-4 w-4" /> {idea.views_count ?? 0}
          </span>
        </div>
      </article>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">Комментарии ({comments.length})</h2>

        <form onSubmit={handleComment} className="mb-6 flex gap-2">
          <input
            value={text}
            onChange={(e) => setText(e.target.value)}
            className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            placeholder="Оставьте комментарий..."
            maxLength={2000}
          />
          <button type="submit" disabled={sending || !text.trim()} className="flex items-center gap-1 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-50">
            <PaperAirplaneIcon className="h-4 w-4" /> Отправить
          </button>
        </form>

        {comments.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Комментариев пока нет.</p>
        ) : (
          <ul className="space-y-4">
            {comments.map((comment) => (
              <li key={comment.id} className="rounded-xl bg-gray-50 p-4 dark:bg-gray-800/60">
                <div className="mb-1 flex items-center gap-2 text-sm">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {comment.user?.name || (comment.user_id === user?.id ? 'Вы' : `Пользователь #${comment.user_id}`)}
                  </span>
                  <span className="text-xs text-gray-400">{formatDateTime(comment.created_at)}</span>
                </div>
                <p className="text-sm text-gray-700 dark:text-gray-300">{comment.text}</p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  )
}
