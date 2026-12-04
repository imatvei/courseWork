import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  LightBulbIcon,
  SparklesIcon,
} from '@heroicons/react/24/outline'
import { aiAPI } from '../services/api'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from '../components/LoadingSpinner'
import { categoryLabel } from '../utils/format'

const DEFAULT_PROMPT = 'Предложи идеи для улучшения городской среды с помощью технологий'

export default function AIGenerationPage() {
  const { success, error: notifyError } = useNotification()
  const [providers, setProviders] = useState(null)
  const [provider, setProvider] = useState('mock')
  const [prompt, setPrompt] = useState(DEFAULT_PROMPT)
  const [numIdeas, setNumIdeas] = useState(3)
  const [saveToDb, setSaveToDb] = useState(true)
  const [result, setResult] = useState(null)
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    let cancelled = false
    aiAPI
      .getProviders()
      .then((data) => {
        if (cancelled) return
        setProviders(data)
        const configured = data.providers?.gigachat?.configured
        setProvider(configured ? 'gigachat' : 'mock')
      })
      .catch(() => {
        if (!cancelled) setProviders({ providers: { mock: { configured: true } }, default: 'mock' })
      })
    return () => {
      cancelled = true
    }
  }, [])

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
      <div>
        <h1 className="flex items-center gap-2 text-2xl font-bold text-gray-900 dark:text-white">
          <SparklesIcon className="h-6 w-6 text-purple-500" /> AI-студия идей
        </h1>
        <p className="text-sm text-gray-500 dark:text-gray-400">
          Генерация идей на базе Sber GigaChat. Без ключей используется офлайн-провайдер mock.
        </p>
      </div>

      <div className="grid gap-6 lg:grid-cols-5">
        <form onSubmit={handleGenerate} className="space-y-4 rounded-2xl border border-gray-200 bg-white p-5 lg:col-span-2 dark:border-gray-800 dark:bg-gray-900">
          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Промпт</label>
            <textarea
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              maxLength={2000}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm outline-none focus:border-indigo-500 dark:border-gray-600 dark:bg-gray-900 dark:text-white"
              placeholder="Опишите область, для которой нужны идеи..."
            />
            <p className="mt-1 text-xs text-gray-400">{prompt.length}/2000</p>
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">Провайдер</label>
            <select
              value={provider}
              onChange={(e) => setProvider(e.target.value)}
              className="w-full rounded-lg border border-gray-300 bg-white px-3 py-2.5 text-sm dark:border-gray-600 dark:bg-gray-900 dark:text-white"
            >
              {providerEntries.map(([name, info]) => (
                <option key={name} value={name} disabled={name !== 'mock' && !info.configured}>
                  {name}
                  {info.configured ? '' : ' (не настроен)'}
                </option>
              ))}
            </select>
            {providers?.fallback_to_mock && provider !== 'mock' && (
              <p className="mt-1 text-xs text-amber-600 dark:text-amber-400">
                При ошибке провайдера автоматически используется mock.
              </p>
            )}
          </div>

          <div>
            <label className="mb-1 block text-sm font-medium text-gray-700 dark:text-gray-300">
              Количество идей: {numIdeas}
            </label>
            <input
              type="range"
              min={1}
              max={10}
              value={numIdeas}
              onChange={(e) => setNumIdeas(e.target.value)}
              className="w-full accent-indigo-600"
            />
          </div>

          <label className="flex items-center gap-2 text-sm text-gray-700 dark:text-gray-300">
            <input type="checkbox" checked={saveToDb} onChange={(e) => setSaveToDb(e.target.checked)} />
            Сохранить идеи как черновики
          </label>

          <button
            type="submit"
            disabled={loading}
            className="flex w-full items-center justify-center gap-2 rounded-lg bg-gradient-to-r from-indigo-600 to-purple-600 px-4 py-2.5 font-semibold text-white hover:from-indigo-700 hover:to-purple-700 disabled:opacity-60"
          >
            <SparklesIcon className="h-5 w-5" />
            {loading ? 'Генерация...' : 'Сгенерировать идеи'}
          </button>
        </form>

        <div className="lg:col-span-3">
          {loading ? (
            <LoadingSpinner text="AI генерирует идеи..." />
          ) : !result ? (
            <div className="flex h-full min-h-[300px] flex-col items-center justify-center rounded-2xl border border-dashed border-gray-300 p-8 text-center dark:border-gray-700">
              <LightBulbIcon className="mb-3 h-12 w-12 text-gray-400" />
              <p className="text-gray-500 dark:text-gray-400">
                Результаты генерации появятся здесь
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              <div className="flex flex-wrap items-center gap-2 text-xs text-gray-500 dark:text-gray-400">
                <span className="rounded-full bg-indigo-50 px-2.5 py-1 font-medium text-indigo-700 dark:bg-indigo-900/40 dark:text-indigo-300">
                  Провайдер: {result.provider}
                </span>
                <span className="rounded-full bg-purple-50 px-2.5 py-1 font-medium text-purple-700 dark:bg-purple-900/40 dark:text-purple-300">
                  Модель: {result.model}
                </span>
                <span>Токенов: {result.tokens_used}</span>
                {saveToDb && (
                  <Link to="/ideas" className="font-medium text-indigo-600 hover:underline dark:text-indigo-400">
                    Посмотреть сохранённые идеи →
                  </Link>
                )}
              </div>

              {result.ideas?.map((idea, index) => (
                <article key={index} className="rounded-2xl border border-gray-200 bg-white p-5 dark:border-gray-800 dark:bg-gray-900">
                  <div className="mb-2 flex items-start justify-between gap-2">
                    <h2 className="text-lg font-semibold text-gray-900 dark:text-white">{idea.title}</h2>
                    {idea.category && (
                      <span className="shrink-0 rounded-full bg-gray-100 px-2.5 py-0.5 text-xs text-gray-600 dark:bg-gray-800 dark:text-gray-300">
                        {categoryLabel(idea.category)}
                      </span>
                    )}
                  </div>
                  <p className="text-sm text-gray-600 dark:text-gray-400">{idea.description}</p>

                  {idea.advantages?.length > 0 && (
                    <div className="mt-3">
                      <h3 className="mb-1 flex items-center gap-1 text-xs font-semibold text-emerald-600 dark:text-emerald-400">
                        <CheckCircleIcon className="h-4 w-4" /> Преимущества
                      </h3>
                      <ul className="list-inside list-disc text-sm text-gray-600 dark:text-gray-400">
                        {idea.advantages.map((a) => <li key={a}>{a}</li>)}
                      </ul>
                    </div>
                  )}

                  {idea.risks?.length > 0 && (
                    <div className="mt-3">
                      <h3 className="mb-1 flex items-center gap-1 text-xs font-semibold text-amber-600 dark:text-amber-400">
                        <ExclamationTriangleIcon className="h-4 w-4" /> Риски
                      </h3>
                      <ul className="list-inside list-disc text-sm text-gray-600 dark:text-gray-400">
                        {idea.risks.map((r) => <li key={r}>{r}</li>)}
                      </ul>
                    </div>
                  )}

                  {idea.implementation_steps?.length > 0 && (
                    <div className="mt-3">
                      <h3 className="mb-1 text-xs font-semibold text-gray-700 dark:text-gray-300">Шаги реализации</h3>
                      <ol className="list-inside list-decimal text-sm text-gray-600 dark:text-gray-400">
                        {idea.implementation_steps.map((step) => <li key={step}>{step}</li>)}
                      </ol>
                    </div>
                  )}
                </article>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  )
}
