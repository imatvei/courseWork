import { useState } from 'react'
import { Link, useLocation, useNavigate } from 'react-router-dom'
import {
  ArrowRightIcon,
  EnvelopeIcon,
  ExclamationCircleIcon,
  LockClosedIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import AuthShell from '../components/AuthShell'
import { useAuth } from '../contexts/AuthContext'
import { useNotification } from '../contexts/NotificationContext'

export default function LoginPage() {
  const { login } = useAuth()
  const { success } = useNotification()
  const navigate = useNavigate()
  const location = useLocation()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setLoading(true)
    try {
      await login(email.trim(), password)
      success('Вход выполнен')
      navigate(location.state?.from || '/dashboard', { replace: true })
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось войти. Проверьте email и пароль.')
    } finally {
      setLoading(false)
    }
  }

  const fillDemo = () => {
    setEmail('demo@example.com')
    setPassword('DemoPass1')
    setError('')
  }

  return (
    <AuthShell
      eyebrow="С возвращением"
      title="Вход в систему"
      subtitle="Продолжите работу с идеями, проектами и командой."
      footer={
        <p>
          Нет аккаунта?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-300">
            Зарегистрироваться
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
          <label htmlFor="email" className="label">
            Email
          </label>
          <div className="relative">
            <EnvelopeIcon className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              id="email"
              type="email"
              autoComplete="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              className="input pl-10"
              placeholder="you@example.com"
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
              autoComplete="current-password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              className="input pl-10"
              placeholder="••••••••"
            />
          </div>
        </div>

        <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
          {loading ? (
            <>
              <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
              Вход...
            </>
          ) : (
            <>
              Войти <ArrowRightIcon className="h-4 w-4" />
            </>
          )}
        </button>
      </form>

      <div className="mt-5 rounded-xl border border-brand-100 bg-brand-50/60 p-3.5 dark:border-brand-500/20 dark:bg-brand-500/10">
        <div className="flex items-start gap-2.5">
          <SparklesIcon className="mt-0.5 h-4 w-4 shrink-0 text-brand-500 dark:text-brand-300" />
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-brand-800 dark:text-brand-200">Демо-доступ</p>
            <p className="mt-0.5 text-[11px] leading-relaxed text-brand-700/80 dark:text-brand-200/70">
              demo@example.com · DemoPass1
            </p>
          </div>
          <button
            type="button"
            onClick={fillDemo}
            className="shrink-0 rounded-lg bg-white px-2.5 py-1 text-[11px] font-semibold text-brand-700 shadow-sm transition hover:bg-brand-50 dark:bg-white/10 dark:text-brand-200 dark:hover:bg-white/15"
          >
            Заполнить
          </button>
        </div>
      </div>
    </AuthShell>
  )
}
