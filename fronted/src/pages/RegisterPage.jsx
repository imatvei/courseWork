import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRightIcon,
  CheckIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  LockClosedIcon,
  UserIcon,
} from '@heroicons/react/24/outline'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'

const RULES = [
  { key: 'length', label: '8+ символов', test: (v) => v.length >= 8 },
  { key: 'upper', label: 'Заглавная буква', test: (v) => /[A-Z]/.test(v) },
  { key: 'lower', label: 'Строчная буква', test: (v) => /[a-z]/.test(v) },
  { key: 'digit', label: 'Цифра', test: (v) => /[0-9]/.test(v) },
]

export default function RegisterPage() {
  const { register } = useAuth()
  const { success } = useNotification()
  const navigate = useNavigate()
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' })
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const update = (field) => (event) => setForm((prev) => ({ ...prev, [field]: event.target.value }))

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (form.password !== form.confirm) {
      setError('Пароли не совпадают')
      return
    }
    if (!RULES.every((rule) => rule.test(form.password))) {
      setError('Пароль должен содержать минимум 8 символов, заглавную и строчную буквы и цифру')
      return
    }

    setLoading(true)
    try {
      await register({ name: form.name.trim(), email: form.email.trim(), password: form.password })
      success('Аккаунт создан. Добро пожаловать!')
      navigate('/dashboard', { replace: true })
    } catch (err) {
      const detail = err.response?.data?.detail
      if (Array.isArray(detail)) {
        setError(detail.map((d) => d.msg).join('; '))
      } else {
        setError(detail || 'Не удалось зарегистрироваться')
      }
    } finally {
      setLoading(false)
    }
  }

  return (
    <AuthShell
      eyebrow="Новый аккаунт"
      title="Создайте аккаунт"
      subtitle="Присоединяйтесь к платформе и начните превращать идеи в проекты."
      footer={
        <p>
          Уже есть аккаунт?{' '}
          <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-300">
            Войти
          </Link>
        </p>
      }
    >
      {error && (
        <div className="alert-error mb-5" role="alert">
          <ExclamationCircleIcon className="mt-0.5 h-4 w-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="name" className="label">
            Имя
          </label>
          <div className="relative">
            <UserIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="name"
              required
              value={form.name}
              onChange={update('name')}
              className="input pl-10"
              placeholder="Иван Иванов"
              autoComplete="name"
            />
          </div>
        </div>

        <div>
          <label htmlFor="email" className="label">
            Email
          </label>
          <div className="relative">
            <EnvelopeIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              required
              value={form.email}
              onChange={update('email')}
              className="input pl-10"
              placeholder="you@example.com"
              autoComplete="email"
            />
          </div>
        </div>

        <div>
          <label htmlFor="password" className="label">
            Пароль
          </label>
          <div className="relative">
            <LockClosedIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="password"
              type="password"
              required
              value={form.password}
              onChange={update('password')}
              className="input pl-10"
              placeholder="Минимум 8 символов"
              autoComplete="new-password"
            />
          </div>
          <div className="mt-2 grid grid-cols-2 gap-1.5">
            {RULES.map((rule) => {
              const passed = rule.test(form.password)
              return (
                <span
                  key={rule.key}
                  className={`inline-flex items-center gap-1.5 text-[11px] transition-colors ${
                    passed ? 'text-emerald-600 dark:text-emerald-400' : 'text-slate-400 dark:text-slate-500'
                  }`}
                >
                  <span
                    className={`flex h-3.5 w-3.5 items-center justify-center rounded-full ${
                      passed ? 'bg-emerald-100 dark:bg-emerald-500/20' : 'bg-slate-100 dark:bg-white/10'
                    }`}
                  >
                    <CheckIcon className="h-2.5 w-2.5" />
                  </span>
                  {rule.label}
                </span>
              )
            })}
          </div>
        </div>

        <div>
          <label htmlFor="confirm" className="label">
            Повторите пароль
          </label>
          <div className="relative">
            <LockClosedIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="confirm"
              type="password"
              required
              value={form.confirm}
              onChange={update('confirm')}
              className={`input pl-10 ${
                form.confirm && form.confirm !== form.password ? 'input-error' : ''
              }`}
              placeholder="••••••••"
              autoComplete="new-password"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Создание...
            </>
          ) : (
            <>
              Создать аккаунт <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </form>
    </AuthShell>
  )
}
