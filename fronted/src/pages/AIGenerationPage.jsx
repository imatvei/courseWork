import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRightIcon,
  CheckCircleIcon,
  ExclamationTriangleIcon,
  ListBulletIcon,
  SparklesIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'
import { aiAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { categoryLabel } from '../utils/format'

const STUDIO_STORAGE_KEY = 'ai-studio-state-v1'

const PROMPT_EXAMPLES = [
  {
    label: 'Умный город',
    prompt: 'Предложи идеи для улучшения городской среды с помощью технологий',
  },
  {
    label: 'Экология',
    prompt: 'Придумай идеи для экологических проектов и снижения отходов',
  },
  {
    label: 'Образование',
    prompt: 'Предложи идеи для современной образовательной платформы с AI-помощником',
  },
  {
    label: 'Здоровье',
    prompt: 'Придумай идеи для цифровых сервисов здоровья и профилактики заболеваний',
  },
]

function readStudioState() {
  try {
    const raw = sessionStorage.getItem(STUDIO_STORAGE_KEY)
    return raw ? JSON.parse(raw) : null
  } catch {
    return null
  }
}

function writeStudioState(state) {
  try {
    sessionStorage.setItem(STUDIO_STORAGE_KEY, JSON.stringify(state))
  } catch {
    // sessionStorage may be unavailable in private mode — ignore.
  }
}

export default function AIGenerationPage() {
  const { success, error: notifyError } = useNotification()
  const [initialState] = useState(() => readStudioState())
  const [providers, setProviders] = useState(null)
  const [provider, setProvider] = useState(initialState?.provider || 'mock')
  const [prompt, setPrompt] = useState(initialState?.prompt || '')
  const [numIdeas, setNumIdeas] = useState(initialState?.numIdeas || 3)
  const [saveToDb, setSaveToDb] = useState(initialState?.saveToDb ?? true)
  const [result, setResult] = useState(initialState?.result || null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    aiAPI
      .getProviders()
      .then((data) => {
        if (cancelled) return
        setProviders(data)
        const isConfigured = (name) => Boolean(data.providers?.[name]?.configured)
        const preferred =
          data.default && isConfigured(data.default)
            ? data.default
            : isConfigured('cloudru')
              ? 'cloudru'
              : isConfigured('gigachat')
                ? 'gigachat'
                : 'mock'
        const savedProvider = initialState?.provider
        const canUseSaved =
          savedProvider &&
          (savedProvider === 'mock' || isConfigured(savedProvider))
        setProvider(canUseSaved ? savedProvider : preferred)
      })
      .catch(() => {
        if (!cancelled) setProviders({ providers: { mock: { configured: true } }, default: 'mock' })
      })
    return () => {
      cancelled = true
    }
  }, [initialState])

  useEffect(() => {
    writeStudioState({ prompt, numIdeas, saveToDb, provider, result })
  }, [prompt, numIdeas, saveToDb, provider, result])

  const handleGenerate = async (event) => {
    event.preventDefault()
    if (prompt.trim().length < 10) {
      notifyError('Промпт должен содержать минимум 10 символов')
      return
    }
    setLoading(true)
    setResult(null)
    try {
      const data = await aiAPI.generate({
        prompt: prompt.trim(),
        num_ideas: Number(numIdeas),
        provider,
        save_to_db: saveToDb,
      })
      setResult(data)
      success(`Сгенерировано идей: ${data.ideas?.length ?? 0}`)
    } catch (err) {
      const detail = err.response?.data?.detail
      notifyError(Array.isArray(detail) ? detail.map((d) => d.msg).join('; ') : detail || 'Ошибка генерации')
    } finally {
      setLoading(false)
    }
  }

  const providerEntries = providers?.providers ? Object.entries(providers.providers) : []

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
        <div>
          <p className="eyebrow mb-1">cloud.ru Foundation Models</p>
          <h1 className="page-title">AI-студия идей</h1>
          <p className="page-subtitle">
            Опишите задачу — модель GigaChat через cloud.ru предложит концепции, преимущества, риски и шаги реализации.
          </p>
        </div>
        <span className="badge badge-brand w-fit">
          <SparklesIcon className="h-3.5 w-3.5" /> mock fallback включён
        </span>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleGenerate} className="card card-pad h-fit space-y-5 lg:col-span-2">
          <div className="flex items-start gap-3">
            <span className="icon-tile bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
              <SparklesIcon className="h-5 w-5" />
            </span>
            <div>
              <h2 className="section-title">Параметры генерации</h2>
              <p className="text-sm text-slate-500 dark:text-slate-400">Настройте запрос к AI-модулю</p>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="ai-prompt">Промпт</label>
            <textarea
              id="ai-prompt"
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={2000}
              className="textarea"
              placeholder="Например: Предложи идеи для улучшения городской среды с помощью технологий"
            />
            <div className="mt-2 flex flex-wrap items-center gap-1.5">
              <span className="text-[11px] font-medium text-slate-400">Примеры:</span>
              {PROMPT_EXAMPLES.map((example) => (
                <button
                  key={example.label}
                  type="button"
                  onClick={() => setPrompt(example.prompt)}
                  className="badge badge-neutral transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/15 dark:hover:text-brand-200"
                >
                  {example.label}
                </button>
              ))}
            </div>
            <div className="mt-1.5 flex items-center justify-between text-xs text-slate-400">
              <span>Минимум 10 символов</span>
              <span>{prompt.length}/2000</span>
            </div>
          </div>

          <div>
            <label className="label" htmlFor="ai-provider">Провайдер</label>
            <select
              id="ai-provider"
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="select"
            >
              {providerEntries.map(([name, info]) => (
                <option key={name} value={name} disabled={name !== 'mock' && !info.configured}>
                  {name}
                  {info.configured ? '' : ' (не настроен)'}
                </option>
              ))}
            </select>
            {providers?.fallback_to_mock && provider !== 'mock' && (
              <p className="field-hint text-amber-600 dark:text-amber-400">
                При ошибке провайдера автоматически используется mock.
              </p>
            )}
          </div>

          <div>
            <div className="mb-2 flex items-center justify-between">
              <label className="label mb-0" htmlFor="ai-count">Количество идей</label>
              <span className="badge badge-brand">{numIdeas}</span>
            </div>
            <input
              id="ai-count"
              type="range"
              min={1}
              max={10}
              value={numIdeas}
              onChange={(e) => setNumIdeas(e.target.value)}
              className="h-2 w-full cursor-pointer appearance-none rounded-full bg-slate-200 accent-brand-600 dark:bg-white/10"
            />
            <div className="mt-1 flex justify-between text-[11px] text-slate-400">
              <span>1</span>
              <span>10</span>
            </div>
          </div>

          <label className="flex cursor-pointer items-start gap-2.5 rounded-xl border border-slate-200 bg-slate-50/60 p-3.5 text-sm dark:border-white/10 dark:bg-white/[0.03]">
            <input
              type="checkbox"
              checked={saveToDb}
              onChange={(e) => setSaveToDb(e.target.checked)}
              className="mt-0.5 h-4 w-4 rounded border-slate-300 text-brand-600 focus:ring-brand-500"
            />
            <span>
              <span className="block font-medium text-slate-800 dark:text-slate-200">Сохранить как черновики</span>
              <span className="block text-xs text-slate-500 dark:text-slate-400">Идеи появятся в разделе «Идеи»</span>
            </span>
          </label>

          <button type="submit" disabled={loading} className="btn btn-primary w-full py-3">
            {loading ? (
              <>
                <span className="h-4 w-4 animate-spin rounded-full border-2 border-white/40 border-t-white" />
                Генерация...
              </>
            ) : (
              <>
                <SparklesIcon className="h-5 w-5" /> Сгенерировать идеи
              </>
            )}
          </button>
        </form>

        <div className="lg:col-span-3">
          {loading ? (
            <div className="card">
              <LoadingSpinner text="AI генерирует идеи..." />
            </div>
          ) : !result ? (
            <div className="relative flex h-full min-h-[420px] flex-col items-center justify-center overflow-hidden rounded-3xl border border-dashed border-slate-300 bg-white/60 p-8 text-center dark:border-white/10 dark:bg-white/[0.02]">
              <div className="pointer-events-none absolute inset-0 bg-dots opacity-40 dark:opacity-10" />
              <div className="relative flex flex-col items-center">
                <div className="relative mb-5 flex h-20 w-20 items-center justify-center rounded-3xl bg-gradient-to-br from-brand-500 via-brand-600 to-violet-600 text-white shadow-glow">
                  <SparklesIcon className="h-9 w-9" />
                  <span className="absolute -right-1 -top-1 h-4 w-4 rounded-full bg-amber-300 ring-4 ring-white dark:ring-[#070b16]" />
                </div>
                <h3 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                  Здесь появятся ваши идеи
                </h3>
                <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                  Заполните промпт и нажмите «Сгенерировать идеи». Модуль предложит концепции
                  с анализом преимуществ, рисков и планом реализации.
                </p>
                <div className="mt-5 flex flex-wrap justify-center gap-2">
                  {PROMPT_EXAMPLES.map((example) => (
                    <button
                      key={example.label}
                      type="button"
                      onClick={() => setPrompt(example.prompt)}
                      className="badge badge-neutral transition hover:bg-brand-50 hover:text-brand-600 dark:hover:bg-brand-500/15 dark:hover:text-brand-200"
                    >
                      {example.label}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="card flex flex-wrap items-center gap-2 p-3.5 text-xs">
                <span className="badge badge-brand">Провайдер: {result.provider}</span>
                <span className="badge badge-neutral">Модель: {result.model}</span>
                <span className="badge badge-neutral">Токенов: {result.tokens_used}</span>
                <div className="ml-auto flex items-center gap-3">
                  {saveToDb && (
                    <Link
                      to="/ideas"
                      className="inline-flex items-center gap-1 font-semibold text-brand-600 hover:text-brand-500 dark:text-brand-300"
                    >
                      Посмотреть идеи <ArrowRightIcon className="h-3.5 w-3.5" />
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={() => setResult(null)}
                    className="inline-flex items-center gap-1 font-medium text-slate-400 transition hover:text-slate-600 dark:hover:text-slate-200"
                    title="Очистить результаты"
                  >
                    <XMarkIcon className="h-3.5 w-3.5" /> Очистить
                  </button>
                </div>
              </div>

              {provider !== 'mock' && result.provider === 'mock' && (
                <div className="flex items-start gap-2.5 rounded-2xl border border-amber-200 bg-amber-50/80 p-4 text-sm text-amber-800 dark:border-amber-500/20 dark:bg-amber-500/10 dark:text-amber-200">
                  <ExclamationTriangleIcon className="mt-0.5 h-5 w-5 shrink-0" />
                  <div>
                    <p className="font-semibold">Выбранный провайдер не ответил — использован mock</p>
                    <p className="mt-1 text-xs leading-relaxed text-amber-700/90 dark:text-amber-200/80">
                      Запрос к <span className="font-semibold">{provider}</span> завершился ошибкой
                      соединения, поэтому идеи сгенерированы офлайн-провайдером mock. Проверьте
                      подключение к cloud.ru или VPN и повторите генерацию.
                    </p>
                  </div>
                </div>
              )}

              {result.ideas?.map((idea, index) => (
                <article key={index} className="card card-pad animate-fade-up" style={{ animationDelay: `${index * 60}ms` }}>
                  <div className="mb-3 flex items-start justify-between gap-3">
                    <div className="flex items-start gap-3">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-brand-50 text-xs font-bold text-brand-600 dark:bg-brand-500/15 dark:text-brand-300">
                        {String(index + 1).padStart(2, '0')}
                      </span>
                      <h2 className="font-display text-lg font-bold leading-snug tracking-tight text-slate-900 dark:text-white">
                        {idea.title}
                      </h2>
                    </div>
                    {idea.category && <span className="badge badge-neutral shrink-0">{categoryLabel(idea.category)}</span>}
                  </div>
                  <p className="text-sm leading-relaxed text-slate-600 dark:text-slate-300">{idea.description}</p>

                  <div className="mt-4 grid gap-3 sm:grid-cols-2">
                    {idea.advantages?.length > 0 && (
                      <div className="rounded-2xl border border-emerald-100 bg-emerald-50/60 p-4 dark:border-emerald-500/15 dark:bg-emerald-500/[0.07]">
                        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-emerald-700 dark:text-emerald-300">
                          <CheckCircleIcon className="h-4 w-4" /> Преимущества
                        </h3>
                        <ul className="space-y-1.5 text-sm text-emerald-800/90 dark:text-emerald-200/80">
                          {idea.advantages.map((a) => (
                            <li key={a} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-emerald-500" />{a}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                    {idea.risks?.length > 0 && (
                      <div className="rounded-2xl border border-amber-100 bg-amber-50/60 p-4 dark:border-amber-500/15 dark:bg-amber-500/[0.07]">
                        <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-amber-700 dark:text-amber-300">
                          <ExclamationTriangleIcon className="h-4 w-4" /> Риски
                        </h3>
                        <ul className="space-y-1.5 text-sm text-amber-800/90 dark:text-amber-200/80">
                          {idea.risks.map((r) => (
                            <li key={r} className="flex gap-2">
                              <span className="mt-1.5 h-1 w-1 shrink-0 rounded-full bg-amber-500" />{r}
                            </li>
                          ))}
                        </ul>
                      </div>
                    )}
                  </div>

                  {idea.implementation_steps?.length > 0 && (
                    <div className="mt-3 rounded-2xl bg-slate-50 p-4 dark:bg-white/[0.03]">
                      <h3 className="mb-2 flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-slate-600 dark:text-slate-300">
                        <ListBulletIcon className="h-4 w-4" /> Шаги реализации
                      </h3>
                      <ol className="space-y-1.5 text-sm text-slate-600 dark:text-slate-400">
                        {idea.implementation_steps.map((step, stepIndex) => (
                          <li key={step} className="flex gap-2.5">
                            <span className="font-semibold text-brand-500 dark:text-brand-300">{stepIndex + 1}.</span>
                            {step}
                          </li>
                        ))}
                      </ol>
                    </div>
                  )}

                  <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-slate-100 pt-3 dark:border-white/[0.06]">
                    {idea.id ? (
                      <Link to={`/ideas/${idea.id}`} className="btn btn-outline btn-sm">
                        Открыть идею <ArrowRightIcon className="h-4 w-4" />
                      </Link>
                    ) : (
                      <p className="text-xs text-slate-400">
                        Идея не сохранена. Включите «Сохранить как черновики», чтобы открыть её на отдельной странице.
                      </p>
                    )}
                    {idea.id && (
                      <span className="text-xs text-slate-400">Черновик доступен в разделе «Идеи»</span>
                    )}
                  </div>
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
