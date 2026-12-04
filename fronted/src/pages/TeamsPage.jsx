import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  LockClosedIcon,
  PlusIcon,
  UserGroupIcon,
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

  const inputClass =
    'w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 focus:ring-2 focus:ring-indigo-200 dark:border-gray-600 dark:bg-gray-900 dark:text-white'

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900 dark:text-white">Команды</h1>
          <p className="text-sm text-gray-500 dark:text-gray-400">Совместная работа над идеями и проектами</p>
        </div>
        <button
          type="button"
          onClick={() => setShowForm((v) => !v)}
          className="flex items-center gap-2 rounded-lg bg-indigo-600 px-4 py-2 text-sm font-medium text-white hover:bg-indigo-700"
        >
          {showForm ? <XMarkIcon className="h-4 w-4" /> : <PlusIcon className="h-4 w-4" />}
          {showForm ? 'Закрыть' : 'Создать команду'}
        </button>
      </div>

      {showForm && (
        <form onSubmit={handleCreate} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
          <h2 className="font-semibold text-gray-900 dark:text-white">Новая команда</h2>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Название</label>
            <input required value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} className={inputClass} placeholder="Команда мечты" />
          </div>
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Описание</label>
            <textarea rows={3} value={form.description} onChange={(e) => setForm({ ...form, description: e.target.value })} className={inputClass} />
          </div>
          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={form.is_public} onChange={(e) => setForm({ ...form, is_public: e.target.checked })} />
            Публичная команда (можно вступить без приглашения)
          </label>
          <div className="flex justify-end">
            <button type="submit" disabled={saving} className="rounded-lg bg-indigo-600 px-5 py-2 text-sm font-medium text-white hover:bg-indigo-700 disabled:opacity-60">
              {saving ? 'Создание...' : 'Создать'}
            </button>
          </div>
        </form>
      )}

      {loading ? (
        <LoadingSpinner text="Загрузка команд..." />
      ) : teams.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-gray-300 p-12 text-center dark:border-gray-700">
          <UserGroupIcon className="mx-auto mb-3 h-10 w-10 text-gray-400" />
          <p className="text-gray-500 dark:text-gray-400">Команд пока нет. Создайте первую!</p>
        </div>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">
          {teams.map((team) => (
            <article key={team.id} className="flex flex-col rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
              <div className="mb-2 flex items-center justify-between">
                <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-indigo-100 text-indigo-600 dark:bg-indigo-900/50 dark:text-indigo-300">
                  <UserGroupIcon className="h-5 w-5" />
                </div>
                {team.is_public ? (
                  <span className="rounded-full bg-emerald-100 px-2 py-0.5 text-xs text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200">Публичная</span>
                ) : (
                  <span className="flex items-center gap-1 rounded-full bg-gray-100 px-2 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                    <LockClosedIcon className="h-3 w-3" /> Закрытая
                  </span>
                )}
              </div>
              <Link to={`/teams/${team.id}`} className="mb-1 text-lg font-semibold text-gray-900 hover:text-indigo-600 dark:text-white dark:hover:text-indigo-400">
                {team.name}
              </Link>
              <p className="mb-4 line-clamp-3 flex-1 text-sm text-gray-600 dark:text-gray-400">
                {team.description || 'Без описания'}
              </p>
              <div className="flex items-center justify-between border-t border-gray-100 pt-3 dark:border-gray-800">
                <span className="text-xs text-gray-500 dark:text-gray-400">
                  {team.member_count ?? 0} участников
                </span>
                <div className="flex gap-2">
                  <button type="button" onClick={() => handleJoin(team.id)} className="rounded-lg border border-indigo-200 px-3 py-1.5 text-xs font-medium text-indigo-700 hover:bg-indigo-50 dark:border-indigo-800 dark:text-indigo-300 dark:hover:bg-indigo-950">
                    Вступить
                  </button>
                  <Link to={`/teams/${team.id}`} className="rounded-lg bg-indigo-600 px-3 py-1.5 text-xs font-medium text-white hover:bg-indigo-700">
                    Открыть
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
