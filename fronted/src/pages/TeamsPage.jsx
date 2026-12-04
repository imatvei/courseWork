import { useEffect, useMemo, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  LockClosedIcon,
  PlusIcon,
  UserGroupIcon,
  UserPlusIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { teamsAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'

const EMPTY = { name: '', description: '', is_public: true }

export default function TeamsPage() {
  const { success, error: notifyError } = useNotification()
  const [teams, setTeams] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState(EMPTY)
  const [saving, setSaving] = useState(false)

  const load = async () => {
    setLoading(true)
    try {
      const data = await teamsAPI.getAll({ limit: 60 })
      setTeams(Array.isArray(data) ? data : data.items || [])
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось загрузить команды')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const handleCreate = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const created = await teamsAPI.create({
        name: form.name.trim(),
        description: form.description.trim() || null,
        is_public: form.is_public,
      })
      setTeams((prev) => [created, ...prev])
      setForm(EMPTY)
      setShowForm(false)
      success('Команда создана')
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось создать команду')
    } finally {
      setSaving(false)
    }
  }

  const handleJoin = async (teamId) => {
    try {
      await teamsAPI.join(teamId)
      success('Вы вступили в команду')
      await load()
    } catch (err) {
      notifyError(err.response?.data?.detail || 'Не удалось вступить в команду')
    }
  }

  const stats = useMemo(
    () => ({
      total: teams.length,
      members: teams.reduce((sum, team) => sum + (team.member_count || 0), 0),
    }),
    [teams],
  )

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">Коллаборация</p>
          <h1 className="page-title">Команды</h1>
          <p className="page-subtitle">
            {stats.total} команд · {stats.members} участников · совместная работа над идеями
          </p>
        </div>
        <button type="button" onClick={() => setShowForm((v) => !v)} className="btn btn-primary">
          {showForm ? <XMarkIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
          {showForm ? 'Закрыть' : 'Создать команду'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="card card-pad animate-fade-up space-y-5">
          <div className="flex items-start gap-3">
            <span className="icon-tile bg-violet-50 text-violet-600 dark:bg-violet-500/15 dark:text-violet-300">
              <UserGroupIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="section-title">Новая команда</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">
                Соберите участников для работы над идеями и проектами.
              </p>
            </div>
          </div>
          <div>
            <label className="label" htmlFor="team-name">Название</label>
            <input
              id="team-name"
              required
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              className="input"
              placeholder="Команда мечты"
            />
          </div>
          <div>
            <label className="label" htmlFor="team-description">Описание</label>
            <textarea
              id="team-description"
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              className="textarea"
            />
          </div>
          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]">
            <input
              type="checkbox"
              checked={form.is_public}
              onChange={(e) => setForm({ ...form, is_public: e.target.checked })}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>
              <span className="block font-medium text-slate-800 dark:text-slate-200">Публичная команда</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">
                Можно вступить без приглашения
              </span>
            </span>
          </label>
          <div className="flex justify-end gap-2 border-t border-slate-100 pt-4 dark:border-white/[0.06]">
            <button type="button" onClick={() => setShowForm(false)} className="btn btn-secondary">
              Отмена
            </button>
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Создание...' : 'Создать команду'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner text="Загрузка команд..." />
      ) : teams.length === 0 ? (
        <div className="empty-state">
          <span className="mb-3 flex h-14 w-14 items-center justify-center rounded-2xl bg-violet-50 text-violet-500 dark:bg-violet-500/10 dark:text-violet-300">
            <UserGroupIcon className="h-7 w-7" />
          </span>
          <h3 className="font-display text-lg font-bold text-slate-900 dark:text-white">Команд пока нет</h3>
          <p className="mt-1 max-w-sm text-sm text-slate-500 dark:text-slate-400">
            Создайте первую команду, чтобы приглашать участников и работать над проектами вместе.
          </p>
          <button type="button" onClick={() => setShowForm(true)} className="btn btn-primary mt-5">
            <PlusIcon className="h-4 w-4" /> Создать команду
          </button>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <article key={team.id} className="card card-interactive group flex flex-col p-5">
              <div className="mb-3 flex items-start justify-between">
                <div className="flex items-center gap-3">
                  <span className="flex h-11 w-11 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 font-display text-lg font-extrabold text-white shadow-sm">
                    {(team.name || '?').slice(0, 1).toUpperCase()}
                  </span>
                  <div className="min-w-0">
                    <Link
                      to={`/teams/${team.id}`}
                      className="block truncate font-display text-lg font-bold tracking-tight text-slate-900 transition hover:text-brand-600 dark:text-white dark:hover:text-brand-300"
                    >
                      {team.name}
                    </Link>
                    <span className="text-xs text-slate-400">{team.member_count ?? 0} участников</span>
                  </div>
                </div>
                {team.is_public ? (
                  <span className="badge badge-success">Публичная</span>
                ) : (
                  <span className="badge badge-neutral">
                    <LockClosedIcon className="h-3 w-3" /> Закрытая
                  </span>
                )}
              </div>
              <p className="line-clamp-3 flex-1 text-sm leading-relaxed text-slate-600 dark:text-slate-400">
                {team.description || 'Без описания'}
              </p>
              <div className="mt-4 flex items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                <span className="inline-flex items-center gap-1.5 text-xs text-slate-400">
                  <UserGroupIcon className="h-4 w-4" /> {team.member_count ?? 0} в команде
                </span>
                <div className="flex gap-2">
                  {team.is_public && (
                    <button
                      type="button"
                      onClick={() => handleJoin(team.id)}
                      className="btn btn-secondary btn-sm"
                    >
                      <UserPlusIcon className="h-3.5 w-3.5" /> Вступить
                    </button>
                  )}
                  <Link to={`/teams/${team.id}`} className="btn btn-primary btn-sm">
                    Открыть <ArrowRightIcon className="h-3.5 w-3.5" />
                  </Link>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  )
}
