import { useState } from 'react'
import { EnvelopeIcon, ShieldCheckIcon, UserCircleIcon } from '@heroicons/react/24/outline'
import { authAPI } from '../services/api'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'
import { formatDate } from '../utils/format'

export default function ProfilePage() {
  const { user, setUser } = useAuth()
  const { success, error: notifyError } = useNotification()
  const [name, setName] = useState(user?.name || '')
  const [bio, setBio] = useState(user?.bio || '')
  const [saving, setSaving] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setSaving(true)
    try {
      const updated = await authAPI.updateProfile({ name: name.trim(), bio: bio.trim() || null })
      setUser(updated)
      localStorage.setItem('user', JSON.stringify(updated))
      success('Профиль обновлён')
    } catch (err) {
      const detail = err.response?.data?.detail
      notifyError(Array.isArray(detail) ? detail.map((d) => d.msg).join('; ') : detail || 'Не удалось обновить профиль')
    } finally {
      setSaving(false)
    }
  }

  const initials = (user?.name || '?').slice(0, 1).toUpperCase()
  const isAdmin = user?.role === 'admin'

  return (
    <div className="space-y-6">
      <div>
        <p className="eyebrow mb-1">Аккаунт</p>
        <h1 className="page-title">Профиль</h1>
        <p className="page-subtitle">Публичная информация о вас и настройки личных данных.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-[320px_minmax(0,1fr)]">
        <aside className="space-y-4">
          <div className="card overflow-hidden">
            <div className="relative h-24 bg-[#0b1020]">
              <div className="pointer-events-none absolute inset-0 bg-hero-mesh" />
              <div className="pointer-events-none absolute inset-0 bg-grid opacity-30" />
            </div>
            <div className="px-5 pb-5">
              <div className="relative z-10 -mt-9 mb-3 flex h-[72px] w-[72px] items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 font-display text-2xl font-extrabold text-white shadow-glow ring-4 ring-white dark:ring-[#0d1424]">
                {initials}
              </div>
              <p className="font-display text-lg font-bold tracking-tight text-slate-900 dark:text-white">{user?.name}</p>
              <p className="mt-0.5 flex items-center gap-1.5 text-sm text-slate-500 dark:text-slate-400">
                <EnvelopeIcon className="h-4 w-4" /> {user?.email}
              </p>
              <span className={`badge mt-3 ${isAdmin ? 'badge-brand' : 'badge-neutral'}`}>
                <ShieldCheckIcon className="h-3.5 w-3.5" />
                {isAdmin ? 'Администратор' : 'Пользователь'}
              </span>
              {user?.bio && (
                <p className="mt-4 border-t border-slate-100 pt-3 text-sm leading-relaxed text-slate-600 dark:border-white/[0.06] dark:text-slate-400">
                  {user.bio}
                </p>
              )}
            </div>
          </div>

          <div className="card card-pad">
            <p className="eyebrow mb-3">Информация</p>
            <dl className="space-y-3 text-sm">
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">ID</dt>
                <dd className="font-medium text-slate-900 dark:text-white">#{user?.id}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Регистрация</dt>
                <dd className="font-medium text-slate-900 dark:text-white">{formatDate(user?.created_at)}</dd>
              </div>
              <div className="flex items-center justify-between gap-2">
                <dt className="text-slate-500 dark:text-slate-400">Email</dt>
                <dd className={`badge ${user?.email_verified ? 'badge-success' : 'badge-warning'}`}>
                  {user?.email_verified ? 'Подтверждён' : 'Не подтверждён'}
                </dd>
              </div>
            </dl>
          </div>
        </aside>

        <form onSubmit={handleSubmit} className="card card-pad h-fit space-y-5">
          <div className="flex items-start gap-3">
            <span className="icon-tile bg-brand-50 text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
              <UserCircleIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="section-title">Личные данные</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Имя и описание видны другим участникам.</p>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="profile-name">Имя</label>
            <input
              id="profile-name"
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="input"
              placeholder="Ваше имя"
            />
          </div>

          <div>
            <label className="label" htmlFor="profile-email">Email</label>
            <input
              id="profile-email"
              value={user?.email || ''}
              disabled
              className="input cursor-not-allowed opacity-70"
            />
            <p className="field-hint">Email изменить нельзя — используется для входа.</p>
          </div>

          <div>
            <div className="flex items-center justify-between">
              <label className="label" htmlFor="profile-bio">О себе</label>
              <span className="text-[11px] text-slate-400">{bio.length}/500</span>
            </div>
            <textarea
              id="profile-bio"
              rows={4}
              value={bio}
              onChange={(e) => setBio(e.target.value)}
              className="textarea"
              placeholder="Коротко о ваших интересах и компетенциях"
              maxLength={500}
            />
          </div>

          <div className="flex justify-end border-t border-slate-100 pt-4 dark:border-white/[0.06]">
            <button type="submit" disabled={saving} className="btn btn-primary">
              {saving ? 'Сохранение...' : 'Сохранить изменения'}
            </button>
          </div>
        </form>
      </div>
    </div>
  )
}
