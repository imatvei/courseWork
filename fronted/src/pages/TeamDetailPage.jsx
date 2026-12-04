import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import { ArrowLeftIcon, UserGroupIcon } from '@heroicons/react/24/outline'
import { teamsAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'

const ROLE_LABELS = { owner: 'Владелец', admin: 'Администратор', member: 'Участник' }

export default function TeamDetailPage() {
  const { id } = useParams()
  const { user } = useAuth()
  const { success, error: notifyError } = useNotification()
  const [team, setTeam] = useState(null)
  const [members, setMembers] = useState([])
  const [loading, setLoading] = useState(true)
  const [accessDenied, setAccessDenied] = useState(false)
  const [email, setEmail] = useState('')
  const [adding, setAdding] = useState(false)

  const load = async () => {
    setLoading(true)
    setAccessDenied(false)
    try {
      const teamData = await teamsAPI.getById(id)
      setTeam(teamData)
      const memberData = await teamsAPI.getMembers(id).catch(() => [])
      setMembers(Array.isArray(memberData) ? memberData : [])
    } catch (err) {
      if (err.response?.status === 403) {
        setAccessDenied(true)
      } else {
        notifyError(err.response?.data?.detail || 'Не удалось загрузить команду')
      }
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [id])

  const handleJoin = async () => {
    try {
      await teamsAPI.join(id)
      success('Вы вступили в команду')
      await load()
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось вступить в команду')
    }
  }

  const handleAddMember = async (event) => {
    event.preventDefault()
    if (!email.trim()) return
    setAdding(true)
    try {
      await teamsAPI.addMember(id, undefined, 'member', email.trim())
      setEmail('')
      success('Участник добавлен')
      await load()
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось добавить участника')
    } finally {
      setAdding(false)
    }
  }

  if (loading) return <LoadingSpinner text="Загрузка команды..." />

  if (accessDenied) {
    return (
      <div className="rounded-2xl border border-amber-200 bg-amber-50 p-8 text-center dark:border-amber-800 dark:bg-amber-900/20">
        <UserGroupIcon className="mx-auto mb-3 h-10 w-10 text-amber-500" />
        <h1 className="mb-2 text-xl font-bold text-gray-900 dark:text-white">Команда #{id}</h1>
        <p className="mb-4 text-sm text-amber-800 dark:text-amber-200">
          Вы не являетесь участником этой команды. Вступите, чтобы увидеть детали.
        </p>
        <button type="button" onClick={handleJoin} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700">
          Вступить в команду
        </button>
        <div className="mt-4">
          <Link to="/teams" className="text-sm text-indigo-600 hover:underline dark:text-indigo-400">← К списку команд</Link>
        </div>
      </div>
    )
  }

  if (!team) return <p className="text-gray-500 dark:text-gray-400">Команда не найдена.</p>

  const myMembership = members.find((m) => m.user_id === user?.id)
  const canManage = myMembership && ['owner', 'admin'].includes(myMembership.role)

  return (
    <div className="space-y-6">
      <Link to="/teams" className="inline-flex items-center gap-1 text-sm text-gray-500 hover:text-indigo-600 dark:text-gray-400">
        <ArrowLeftIcon className="h-4 w-4" /> Назад к командам
      </Link>

      <div className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <div className="flex items-start gap-4">
          <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
            <UserGroupIcon className="h-7 w-7" />
          </div>
          <div>
            <h1 className="text-2xl font-bold text-gray-900 dark:text-white">{team.name}</h1>
            <p className="mt-1 text-sm text-gray-600 dark:text-gray-400">{team.description || 'Без описания'}</p>
            <p className="mt-2 text-xs text-gray-400">
              {team.is_public ? 'Публичная команда' : 'Закрытая команда'} · {team.member_count ?? members.length} участников
            </p>
          </div>
        </div>
      </div>

      <section className="rounded-2xl border border-gray-200 bg-white p-6 dark:border-gray-800 dark:bg-gray-900">
        <h2 className="mb-4 font-semibold text-gray-900 dark:text-white">Участники</h2>
        {members.length === 0 ? (
          <p className="text-sm text-gray-500 dark:text-gray-400">Нет данных об участниках.</p>
        ) : (
          <ul className="divide-y divide-gray-100 dark:divide-gray-800">
            {members.map((member) => (
              <li key={member.id} className="flex items-center justify-between py-3">
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-full bg-indigo-100 text-sm font-semibold text-indigo-700 dark:bg-indigo-900 dark:text-indigo-200">
                    {(member.user?.name || '?').slice(0, 1).toUpperCase()}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900 dark:text-white">
                      {member.user?.name || `Пользователь #${member.user_id}`}
                    </p>
                    <p className="text-xs text-gray-500 dark:text-gray-400">{member.user?.role || ''}</p>
                  </div>
                </div>
                <span className="rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                  {ROLE_LABELS[member.role] || member.role}
                </span>
              </li>
            ))}
          </ul>
        )}

        {canManage && (
          <form onSubmit={handleAddMember} className="mt-4 flex gap-2 border-t border-gray-100 pt-4 dark:border-gray-800">
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="flex-1 rounded-lg border border-gray-300 bg-white px-3 py-2 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              placeholder="email участника"
            />
            <button type="submit" disabled={adding} className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
              {adding ? '...' : 'Добавить'}
            </button>
          </form>
        )}
      </section>
    </div>
  )
}
