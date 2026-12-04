import { useEffect, useState } from 'react'
import { Link, useParams } from 'react-router-dom'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { validationAPI } from '../services/api'
import Logo from '../components/Logo'
import LoadingSpinner from '../components/LoadingSpinner'

const INTEREST_TONE = {
  0: 'border-brand-500 bg-brand-50 text-brand-700 dark:border-brand-400 dark:bg-brand-500/15 dark:text-brand-200',
  1: 'border-amber-400 bg-amber-50 text-amber-700 dark:border-amber-400 dark:bg-amber-500/15 dark:text-amber-200',
  2: 'border-slate-300 bg-slate-50 text-slate-600 dark:border-white/20 dark:bg-white/[0.05] dark:text-slate-300',
}

export default function ValidationLandingPage() {
  const { slug } = useParams()
  const [page, setPage] = useState(null)
  const [loading, setLoading] = useState(true)
  const [notFound, setNotFound] = useState(false)
  const [form, setForm] = useState({
    name: '',
    email: '',
    interest: '',
    comment: '',
  })
  const [submitting, setSubmitting] = useState(false)
  const [submitted, setSubmitted] = useState(false)
  const [error, setError] = useState('')

  useEffect(() => {
    let cancelled = false
    setLoading(true)
    validationAPI
      .getPage(slug)
      .then((data) => {
        if (!cancelled) setPage(data)
      })
      .catch((err) => {
        if (!cancelled) {
          if (err.response?.status === 404) setNotFound(true)
          else setError(err.response?.data?.detail || 'Не удалось загрузить страницу')
        }
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [slug])

  const options = page?.survey_options?.length
    ? page.survey_options
    : ['Да, мне интересно', 'Возможно', 'Нет, не актуально']
  const interestValues = ['yes', 'maybe', 'no']

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    if (!form.interest && !form.email && !form.comment && !form.name) {
      setError('Выберите вариант ответа или оставьте контакт')
      return
    }
    setSubmitting(true)
    try {
      await validationAPI.submitResponse(slug, {
        name: form.name.trim() || null,
        email: form.email.trim() || null,
        interest: form.interest || null,
        comment: form.comment.trim() || null,
      })
      setSubmitted(true)
    } catch (err) {
      setError(err.response?.data?.detail || 'Не удалось отправить ответ')
    } finally {
      setSubmitting(false)
    }
  }

  if (loading) return <LoadingSpinner fullScreen text="Загрузка страницы..." />

  if (notFound) {
    return (
      <div className="flex min-h-screen flex-col items-center justify-center gap-4 bg-slate-50 px-4 text-center dark:bg-[#070b14]">
        <span className="flex h-14 w-14 items-center justify-center rounded-2xl bg-amber-50 text-amber-500 dark:bg-amber-500/10">
          <ExclamationTriangleIcon className="h-7 w-7" />
        </span>
        <h1 className="font-display text-2xl font-extrabold text-slate-900 dark:text-white">
          Страница не найдена
        </h1>
        <p className="max-w-sm text-sm text-slate-500 dark:text-slate-400">
          Возможно, автор отключил валидацию или ссылка устарела.
        </p>
        <Link to="/" className="btn btn-primary">
          На главную
        </Link>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gradient-to-b from-slate-50 via-white to-brand-50/40 dark:from-[#070b14] dark:via-[#0a1020] dark:to-[#0d1424]">
      <header className="mx-auto flex max-w-5xl items-center justify-between px-5 py-6">
        <Logo subtitle="Валидация идеи" />
        <span className="badge badge-brand hidden sm:inline-flex">
          <SparklesIcon className="mr-1 h-3.5 w-3.5" /> AI-лендинг
        </span>
      </header>

      <main className="mx-auto grid max-w-5xl gap-6 px-5 pb-16 lg:grid-cols-[minmax(0,1fr)_380px]">
        <section className="card card-pad lg:py-10">
          <span className="eyebrow">Проверка спроса</span>
          <h1 className="mt-3 font-display text-3xl font-extrabold leading-tight tracking-tight text-slate-900 sm:text-4xl dark:text-white">
            {page?.headline}
          </h1>
          {page?.subheadline && (
            <p className="mt-3 text-lg leading-relaxed text-slate-600 dark:text-slate-300">
              {page.subheadline}
            </p>
          )}
          {page?.description && (
            <p className="mt-5 whitespace-pre-line text-[15px] leading-relaxed text-slate-600 dark:text-slate-300">
              {page.description}
            </p>
          )}

          {page?.benefits?.length > 0 && (
            <ul className="mt-7 space-y-3">
              {page.benefits.map((benefit) => (
                <li key={benefit} className="flex items-start gap-3 text-[15px] leading-relaxed text-slate-700 dark:text-slate-200">
                  <CheckCircleIcon className="mt-0.5 h-5 w-5 shrink-0 text-emerald-500" />
                  <span>{benefit}</span>
                </li>
              ))}
            </ul>
          )}

          {page?.author_name && (
            <p className="mt-8 border-t border-slate-100 pt-5 text-xs text-slate-400 dark:border-white/[0.06]">
              Автор идеи: <span className="font-medium text-slate-600 dark:text-slate-300">{page.author_name}</span>
            </p>
          )}
        </section>

        <aside className="card card-pad h-fit lg:sticky lg:top-6">
          {submitted ? (
            <div className="py-6 text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-emerald-50 text-emerald-500 dark:bg-emerald-500/10">
                <CheckCircleIcon className="h-7 w-7" />
              </span>
              <h2 className="font-display text-xl font-extrabold text-slate-900 dark:text-white">
                Спасибо за ответ!
              </h2>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Ваш голос поможет автору понять, стоит ли развивать идею.
              </p>
              <button
                type="button"
                onClick={() => {
                  setSubmitted(false)
                  setForm({ name: '', email: '', interest: '', comment: '' })
                }}
                className="btn btn-outline mt-5 w-full"
              >
                Отправить ещё один ответ
              </button>
            </div>
          ) : (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <h2 className="font-display text-lg font-extrabold text-slate-900 dark:text-white">
                  {page?.survey_question || 'Насколько вам интересна эта идея?'}
                </h2>
                <p className="mt-1 text-xs text-slate-400">Займёт меньше минуты</p>
              </div>

              <div className="space-y-2">
                {options.slice(0, 3).map((option, index) => {
                  const value = interestValues[index]
                  const active = form.interest === value
                  return (
                    <button
                      key={`${value}-${option}`}
                      type="button"
                      onClick={() => setForm((prev) => ({ ...prev, interest: value }))}
                      className={`flex w-full items-center gap-3 rounded-xl border px-4 py-3 text-left text-sm font-medium transition ${
                        active
                          ? INTEREST_TONE[index]
                          : 'border-slate-200 bg-white text-slate-600 hover:border-brand-300 hover:bg-brand-50/50 dark:border-white/10 dark:bg-white/[0.03] dark:text-slate-300 dark:hover:border-brand-400/40'
                      }`}
                    >
                      <span
                        className={`flex h-5 w-5 shrink-0 items-center justify-center rounded-full border-2 ${
                          active ? 'border-current' : 'border-slate-300 dark:border-white/25'
                        }`}
                      >
                        {active && <span className="h-2.5 w-2.5 rounded-full bg-current" />}
                      </span>
                      {option}
                    </button>
                  )
                })}
              </div>

              <div className="space-y-2">
                <label htmlFor="visitor-name" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Имя <span className="font-normal text-slate-400">(необязательно)</span>
                </label>
                <input
                  id="visitor-name"
                  value={form.name}
                  onChange={(e) => setForm((prev) => ({ ...prev, name: e.target.value }))}
                  className="input"
                  placeholder="Как к вам обращаться"
                  maxLength={255}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="visitor-email" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Email <span className="font-normal text-slate-400">(для связи)</span>
                </label>
                <input
                  id="visitor-email"
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm((prev) => ({ ...prev, email: e.target.value }))}
                  className="input"
                  placeholder="you@example.com"
                  maxLength={255}
                />
              </div>

              <div className="space-y-2">
                <label htmlFor="visitor-comment" className="text-xs font-semibold text-slate-500 dark:text-slate-400">
                  Комментарий <span className="font-normal text-slate-400">(необязательно)</span>
                </label>
                <textarea
                  id="visitor-comment"
                  rows={3}
                  value={form.comment}
                  onChange={(e) => setForm((prev) => ({ ...prev, comment: e.target.value }))}
                  className="textarea"
                  placeholder="Что вам нравится или чего не хватает?"
                  maxLength={2000}
                />
              </div>

              {error && (
                <p className="rounded-xl bg-rose-50 px-3 py-2 text-xs font-medium text-rose-600 dark:bg-rose-500/10 dark:text-rose-300">
                  {error}
                </p>
              )}

              <button type="submit" disabled={submitting} className="btn btn-primary w-full">
                {submitting ? 'Отправка...' : page?.cta_label || 'Оставить заявку'}
              </button>
              <p className="text-center text-[11px] leading-relaxed text-slate-400">
                Ответы видит только автор идеи. Это не регистрация и не рассылка.
              </p>
            </form>
          )}
        </aside>
      </main>
    </div>
  )
}
