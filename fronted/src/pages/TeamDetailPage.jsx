import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  ArrowLeftIcon,
  EnvelopeIcon,
  LockClosedIcon,
  UserGroupIcon,
  UserPlusIcon,
} from '@heroicons/react/24/outline'
import { teamsAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'

const ROLE_LABELS = { owner: 'Владелец', admin: 'Администратор', member: 'Участник' }
const ROLE_STYLES = {
  owner: 'badge bg-amber-50 text-amber-700 dark:bg-amber-500/15 dark:text-amber-300',
  admin: 'badge badge-brand',
  member: 'badge badge-neutral',
}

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
      <div className="mx-auto max-w-lg">
        <div className="card card-pad text-center">
          <span className="mx-auto mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/10 dark:text-amber-300">
            <LockClosedIcon className="h-7 w-7" />
          </span>
          <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">Команда #{id}</h1>
          <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
            Вы не являетесь участником этой команды. Вступите, чтобы увидеть участников и детали.
          </p>
          <div className="mt-5 flex flex-wrap justify-center gap-2">
            <button type="button" onClick={handleJoin} className="btn btn-primary">
              <UserPlusIcon className="h-4 w-4" /> Вступить в команду
            </button>
            <Link to="/teams" className="btn btn-secondary">К списку команд</Link>
          </div>
        </div>
      </div>
    )
  }

  if (!team) return <p className="text-slate-500 dark:text-slate-400">Команда не найдена.</p>

  const myMembership = members.find((m) => m.user_id === user?.id)
  const canManage = myMembership && ['owner', 'admin'].includes(myMembership.role)

  return (
    <div className="space-y-5">
      <Link
        to="/teams"
        className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-500 transition hover:text-brand-600 dark:text-slate-400 dark:hover:text-brand-300"
      >
        <ArrowLeftIcon className="h-4 w-4" /> Назад к командам
      </Link>

      <div className="grid gap-6 lg:grid-cols-[minmax(0,1fr)_320px]">
        <div className="space-y-6">
          <section className="card card-pad">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
              <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 font-display text-2xl font-extrabold text-white shadow-glow">
                {(team.name || '?').slice(0, 1).toUpperCase()}
              </span>
              <div className="min-w-0 flex-1">
                <div className="flex flex-wrap items-center gap-2">
                  <h1 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
                    {team.name}
                  </h1>
                  {team.is_public ? (
                    <span className="badge badge-success">Публичная</span>
                  ) : (
                    <span className="badge badge-neutral"><LockClosedIcon className="h-3 w-3" /> Закрытая</span>
                  )}
                </div>
                <p className="mt-1.5 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                  {team.description || 'Без описания'}
                </p>
                <p className="mt-2 inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <UserGroupIcon className="h-4 w-4" /> {team.member_count ?? members.length} участников
                </p>
              </div>
            </div>
          </section>

          <section className="card card-pad">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="section-title">Участники</h2>
              <span className="badge badge-neutral">{members.length}</span>
            </div>
            {members.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-200 px-5 py-8 text-center dark:border-white/10">
                <p className="text-sm text-slate-500 dark:text-slate-400">Нет данных об участниках.</p>
              </div>
            ) : (
              <ul className="divide-y divide-slate-100 dark:divide-white/[0.06]">
                {members.map((member) => {
                  const name = member.user?.name || `Пользователь #${member.user_id}`
                  return (
                    <li key={member.id} className="flex items-center justify-between gap-3 py-3">
                      <div className="flex min-w-0 items-center gap-3">
                        <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-slate-100 text-sm font-bold text-slate-600 dark:bg-white/[0.08] dark:text-slate-300">
                          {name.slice(0, 1).toUpperCase()}
                        </span>
                        <div className="min-w-0">
                          <p className="truncate text-sm font-semibold text-slate-900 dark:text-white">{name}</p>
                          <p className="truncate text-xs text-slate-500 dark:text-slate-400">
                            {member.user?.email || (member.user_id === user?.id ? 'Вы' : '')}
                          </p>
                        </div>
                      </div>
                      <span className={ROLE_STYLES[member.role] || 'badge badge-neutral'}>
                        {ROLE_LABELS[member.role] || member.role}
                      </span>
                    </li>
                  )
                })}
              </ul>
            )}

            {canManage && (
              <form onSubmit={handleAddMember} className="mt-4 flex flex-col gap-2 border-t border-slate-100 pt-4 sm:flex-row dark:border-white/[0.06]">
                <div className="relative flex-1">
                  <EnvelopeIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="input pl-10"
                    placeholder="email участника"
                    aria-label="Email нового участника"
                  />
                </div>
                <button type="submit" disabled={adding} className="btn btn-primary shrink-0">
                  <UserPlusIcon className="h-4 w-4" /> {adding ? 'Добавление...' : 'Добавить'}
                </button>
              </form>
            )}
          </section>
        </div>

        <aside className="space-y-4 lg:sticky lg:top-24 lg:self-start">
          <div className="card card-pad">
            <p className="eyebrow mb-3">О команде</p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Тип</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{team.is_public ? 'Публичная' : 'Закрытая'}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Участников</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{team.member_count ?? members.length}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Ваша роль</dt>
                <dd className="font-medium text-slate-900 dark:text-white">
                  {myMembership ? ROLE_LABELS[myMembership.role] : 'Не участник'}
                </dd>
              </div>
            </dl>
            {!myMembership && team.is_public && (
              <button type="button" onClick={handleJoin} className="btn btn-primary mt-4 w-full">
                <UserPlusIcon className="h-4 w-4" /> Вступить в команду
              </button>
            )}
          </div>

          <div className="card-muted p-5">
            <p className="text-sm font-semibold text-slate-900 dark:text-white">Совместная работа</p>
            <p className="mt-1 text-xs leading-relaxed text-slate-500 dark:text-slate-400">
              Участники команды могут предлагать идеи, голосовать и превращать лучшие
              концепции в проекты.
            </p>
            <Link to="/ideas" className="btn btn-outline btn-sm mt-3 w-full">Перейти к идеям</Link>
          </div>
        </aside>
      </div>
    </div>
  )
}
