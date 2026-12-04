import { useState } from 'react'
import { 
  XMarkIcon, 
  SparklesIcon,
  LightBulbIcon,
  ArrowPathIcon,
  CheckCircleIcon,
  DocumentDuplicateIcon
} from '@heroicons/react/24/outline'
import { useNotification } from '../contexts/NotificationContext'
import LoadingSpinner from './LoadingSpinner'
import api from '../services/api'

export default function IdeaGenerationModal({ isOpen, onClose, onSuccess }) {
  const { showNotification } = useNotification()
  
  const [step, setStep] = useState(1) // 1: input, 2: generating, 3: results
  const [loading, setLoading] = useState(false)
  
  // Form data
  const [formData, setFormData] = useState({
    topic: '',
    category: '',
    keywords: '',
    target_audience: '',
    goals: '',
    constraints: '',
    creativity_level: 'medium', // low, medium, high
    idea_count: 3
  })

  // Generated ideas
  const [generatedIdeas, setGeneratedIdeas] = useState([])
  const [selectedIdeas, setSelectedIdeas] = useState([])

  // Reset form
  const resetForm = () => {
    setFormData({
      topic: '',
      category: '',
      keywords: '',
      target_audience: '',
      goals: '',
      constraints: '',
      creativity_level: 'medium',
      idea_count: 3
    })
    setGeneratedIdeas([])
    setSelectedIdeas([])
    setStep(1)
  }

  // Handle input change
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({ ...prev, [name]: value }))
  }

  // Generate ideas with AI
  const handleGenerate = async () => {
    if (!formData.topic.trim()) {
      showNotification('Пожалуйста, укажите тему', 'warning')
      return
    }

    try {
      setLoading(true)
      setStep(2)

      const response = await api.post('/ai/generate-ideas', {
        topic: formData.topic,
        category: formData.category,
        keywords: formData.keywords.split(',').map(k => k.trim()).filter(Boolean),
        target_audience: formData.target_audience,
        goals: formData.goals,
        constraints: formData.constraints,
        creativity_level: formData.creativity_level,
        count: formData.idea_count
      })

      setGeneratedIdeas(response.data.ideas || [])
      setStep(3)
      showNotification('Идеи успешно сгенерированы!', 'success')
    } catch (error) {
      console.error('Error generating ideas:', error)
      showNotification(
        error.response?.data?.detail || 'Ошибка генерации идей',
        'error'
      )
      setStep(1)
    } finally {
      setLoading(false)
    }
  }

  // Regenerate ideas
  const handleRegenerate = () => {
    setStep(1)
    setGeneratedIdeas([])
    setSelectedIdeas([])
  }

  // Toggle idea selection
  const toggleIdeaSelection = (ideaId) => {
    setSelectedIdeas(prev => 
      prev.includes(ideaId)
        ? prev.filter(id => id !== ideaId)
        : [...prev, ideaId]
    )
  }

  // Save selected ideas
  const handleSaveIdeas = async () => {
    if (selectedIdeas.length === 0) {
      showNotification('Выберите хотя бы одну идею', 'warning')
      return
    }

    try {
      setLoading(true)

      const ideasToSave = generatedIdeas
        .filter(idea => selectedIdeas.includes(idea.id))
        .map(idea => ({
          title: idea.title,
          description: idea.description,
          category: idea.category || formData.category,
          tags: idea.tags || [],
          is_ai_generated: true,
          ai_prompt: formData.topic
        }))

      // Save all selected ideas
      const savedIdeas = await Promise.all(
        ideasToSave.map(idea => api.post('/ideas', idea))
      )

      showNotification(
        `Сохранено ${savedIdeas.length} ${savedIdeas.length === 1 ? 'идея' : 'идей'}`,
        'success'
      )

      if (onSuccess) {
        onSuccess(savedIdeas.map(r => r.data))
      }

      resetForm()
      onClose()
    } catch (error) {
      console.error('Error saving ideas:', error)
      showNotification('Ошибка сохранения идей', 'error')
    } finally {
      setLoading(false)
    }
  }

  if (!isOpen) return null

  return (
    <div className="fixed inset-0 z-50 overflow-y-auto">
      {/* Backdrop */}
      <div 
        className="fixed inset-0 bg-black bg-opacity-50 transition-opacity"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="flex min-h-screen items-center justify-center p-4">
        <div className="relative bg-white dark:bg-gray-800 rounded-xl shadow-2xl w-full max-w-4xl max-h-[90vh] overflow-hidden">
          {/* Header */}
          <div className="sticky top-0 bg-gradient-to-r from-purple-600 to-indigo-600 px-6 py-4 z-10">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="p-2 bg-white/20 rounded-lg">
                  <SparklesIcon className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h2 className="text-xl font-bold text-white">
                    AI Генератор идей
                  </h2>
                  <p className="text-sm text-purple-100">
                    Создайте уникальные идеи с помощью искусственного интеллекта
                  </p>
                </div>
              </div>
              <button
                onClick={onClose}
                className="p-2 text-white hover:bg-white/20 rounded-lg transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Progress Steps */}
            {step !== 2 && (
              <div className="flex items-center gap-2 mt-4">
                {[
                  { num: 1, label: 'Параметры' },
                  { num: 2, label: 'Генерация' },
                  { num: 3, label: 'Результаты' }
                ].map((s) => (
                  <div key={s.num} className="flex-1">
                    <div className={`h-1.5 rounded-full transition-all ${
                      s.num <= step 
                        ? 'bg-white' 
                        : 'bg-white/30'
                    }`} />
                    <div className="text-xs text-white mt-1 text-center">
                      {s.label}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Body */}
          <div className="overflow-y-auto max-h-[calc(90vh-200px)]">
            {/* Step 1: Input Parameters */}
            {step === 1 && (
              <div className="p-6 space-y-5">
                {/* Topic */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Тема или проблема <span className="text-red-500">*</span>
                  </label>
                  <textarea
                    name="topic"
                    value={formData.topic}
                    onChange={handleChange}
                    rows={3}
                    placeholder="Например: 'Экологичная упаковка для продуктов' или 'Решение проблемы пробок в городе'"
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white placeholder-gray-500 dark:placeholder-gray-400 resize-none"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Опишите тему или проблему, для которой нужны идеи
                  </p>
                </div>

                {/* Category */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Категория
                  </label>
                  <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  >
                    <option value="">Выберите категорию</option>
                    <option value="technology">🚀 Технологии</option>
                    <option value="business">💼 Бизнес</option>
                    <option value="education">📚 Образование</option>
                    <option value="healthcare">🏥 Здравоохранение</option>
                    <option value="finance">💰 Финансы</option>
                    <option value="entertainment">🎮 Развлечения</option>
                    <option value="social">🤝 Социальные проекты</option>
                    <option value="ecology">🌱 Экология</option>
                    <option value="other">📦 Другое</option>
                  </select>
                </div>

                {/* Keywords */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ключевые слова
                  </label>
                  <input
                    type="text"
                    name="keywords"
                    value={formData.keywords}
                    onChange={handleChange}
                    placeholder="инновации, AI, устойчивость..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                  <p className="mt-1 text-xs text-gray-500 dark:text-gray-400">
                    Разделите ключевые слова запятыми
                  </p>
                </div>

                {/* Two columns */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {/* Target Audience */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Целевая аудитория
                    </label>
                    <input
                      type="text"
                      name="target_audience"
                      value={formData.target_audience}
                      onChange={handleChange}
                      placeholder="Студенты, предприниматели..."
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    />
                  </div>

                  {/* Goals */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Цели
                    </label>
                    <input
                      type="text"
                      name="goals"
                      value={formData.goals}
                      onChange={handleChange}
                      placeholder="Увеличить продажи, помочь людям..."
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>

                {/* Constraints */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Ограничения или требования
                  </label>
                  <input
                    type="text"
                    name="constraints"
                    value={formData.constraints}
                    onChange={handleChange}
                    placeholder="Бюджет до 100к, экологичность, без программирования..."
                    className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                  />
                </div>

                {/* Creativity Level */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-3">
                    Уровень креативности
                  </label>
                  <div className="grid grid-cols-3 gap-3">
                    {[
                      { value: 'low', label: 'Консервативный', emoji: '🎯', desc: 'Практичные идеи' },
                      { value: 'medium', label: 'Сбалансированный', emoji: '⚖️', desc: 'Баланс инноваций' },
                      { value: 'high', label: 'Инновационный', emoji: '🚀', desc: 'Смелые идеи' }
                    ].map((level) => (
                      <button
                        key={level.value}
                        type="button"
                        onClick={() => setFormData(prev => ({ ...prev, creativity_level: level.value }))}
                        className={`p-4 rounded-lg border-2 text-center transition-all ${
                          formData.creativity_level === level.value
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/30'
                            : 'border-gray-300 dark:border-gray-600 hover:border-gray-400'
                        }`}
                      >
                        <div className="text-2xl mb-1">{level.emoji}</div>
                        <div className="text-sm font-medium text-gray-900 dark:text-white mb-1">
                          {level.label}
                        </div>
                        <div className="text-xs text-gray-500 dark:text-gray-400">
                          {level.desc}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Idea Count */}
                <div>
                  <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                    Количество идей: {formData.idea_count}
                  </label>
                  <input
                    type="range"
                    name="idea_count"
                    min="1"
                    max="10"
                    value={formData.idea_count}
                    onChange={handleChange}
                    className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer dark:bg-gray-700"
                  />
                  <div className="flex justify-between text-xs text-gray-500 dark:text-gray-400 mt-1">
                    <span>1</span>
                    <span>10</span>
                  </div>
                </div>

                {/* Info Box */}
                <div className="p-4 bg-blue-50 dark:bg-blue-900/20 border border-blue-200 dark:border-blue-800 rounded-lg">
                  <div className="flex gap-3">
                    <LightBulbIcon className="w-5 h-5 text-blue-600 dark:text-blue-400 flex-shrink-0 mt-0.5" />
                    <div className="text-sm text-blue-800 dark:text-blue-300">
                      <p className="font-medium mb-1">💡 Совет:</p>
                      <p>Чем подробнее вы опишете тему и требования, тем более релевантные идеи сгенерирует AI.</p>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* Step 2: Generating */}
            {step === 2 && (
              <div className="p-12 text-center">
                <div className="max-w-md mx-auto">
                  <div className="relative">
                    <div className="w-24 h-24 mx-auto mb-6">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-full animate-pulse" />
                      <div className="absolute inset-2 bg-white dark:bg-gray-800 rounded-full flex items-center justify-center">
                        <SparklesIcon className="w-12 h-12 text-indigo-600 animate-spin" />
                      </div>
                    </div>
                  </div>

                  <h3 className="text-2xl font-bold text-gray-900 dark:text-white mb-3">
                    Генерируем идеи...
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 mb-6">
                    AI анализирует вашу тему и создаёт уникальные идеи
                  </p>

                  {/* Progress animation */}
                  <div className="space-y-3">
                    {[
                      'Анализ темы и контекста...',
                      'Поиск инновационных решений...',
                      'Формирование идей...',
                      'Проверка уникальности...'
                    ].map((text, index) => (
                      <div 
                        key={index}
                        className="flex items-center gap-3 text-sm text-gray-600 dark:text-gray-400 animate-pulse"
                        style={{ animationDelay: `${index * 0.5}s` }}
                      >
                        <div className="w-2 h-2 bg-indigo-600 rounded-full" />
                        {text}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            )}

            {/* Step 3: Results */}
            {step === 3 && (
              <div className="p-6">
                {/* Header */}
                <div className="flex items-center justify-between mb-6">
                  <div>
                    <h3 className="text-lg font-semibold text-gray-900 dark:text-white">
                      Сгенерировано идей: {generatedIdeas.length}
                    </h3>
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Выберите идеи, которые хотите сохранить
                    </p>
                  </div>
                  <button
                    onClick={handleRegenerate}
                    className="flex items-center gap-2 px-4 py-2 text-sm font-medium text-indigo-600 dark:text-indigo-400 hover:bg-indigo-50 dark:hover:bg-indigo-900/20 rounded-lg transition-colors"
                  >
                    <ArrowPathIcon className="w-4 h-4" />
                    Сгенерировать заново
                  </button>
                </div>

                {/* Ideas Grid */}
                <div className="space-y-4">
                  {generatedIdeas.map((idea) => {
                    const isSelected = selectedIdeas.includes(idea.id)
                    
                    return (
                      <div
                        key={idea.id}
                        onClick={() => toggleIdeaSelection(idea.id)}
                        className={`relative p-5 rounded-lg border-2 cursor-pointer transition-all ${
                          isSelected
                            ? 'border-indigo-600 bg-indigo-50 dark:bg-indigo-900/20'
                            : 'border-gray-200 dark:border-gray-700 hover:border-gray-300 dark:hover:border-gray-600'
                        }`}
                      >
                        {/* Selection Indicator */}
                        <div className={`absolute top-4 right-4 w-6 h-6 rounded-full border-2 flex items-center justify-center transition-all ${
                          isSelected
                            ? 'bg-indigo-600 border-indigo-600'
                            : 'border-gray-300 dark:border-gray-600'
                        }`}>
                          {isSelected && (
                            <CheckCircleIcon className="w-5 h-5 text-white" />
                          )}
                        </div>

                        {/* Content */}
                        <div className="pr-10">
                          <div className="flex items-start gap-3 mb-3">
                            <div className="p-2 bg-gradient-to-r from-purple-600 to-indigo-600 rounded-lg">
                              <LightBulbIcon className="w-5 h-5 text-white" />
                            </div>
                            <div className="flex-1">
                              <h4 className="text-lg font-semibold text-gray-900 dark:text-white mb-2">
                                {idea.title}
                              </h4>
                              <p className="text-sm text-gray-600 dark:text-gray-400 leading-relaxed">
                                {idea.description}
                              </p>
                            </div>
                          </div>

                          {/* Tags */}
                          {idea.tags && idea.tags.length > 0 && (
                            <div className="flex flex-wrap gap-2 mb-3">
                              {idea.tags.map((tag, index) => (
                                <span
                                  key={index}
                                  className="px-2 py-1 bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300 text-xs rounded-full"
                                >
                                  #{tag}
                                </span>
                              ))}
                            </div>
                          )}

                          {/* Metrics */}
                          {idea.metrics && (
                            <div className="grid grid-cols-3 gap-3 pt-3 border-t border-gray-200 dark:border-gray-700">
                              <div className="text-center">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                  Инновационность
                                </div>
                                <div className="flex items-center justify-center gap-1">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div 
                                      className="bg-indigo-600 h-2 rounded-full transition-all"
                                      style={{ width: `${idea.metrics.innovation}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-semibold text-indigo-600 dark:text-indigo-400">
                                    {idea.metrics.innovation}%
                                  </span>
                                </div>
                              </div>
                              <div className="text-center">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                  Выполнимость
                                </div>
                                <div className="flex items-center justify-center gap-1">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div 
                                      className="bg-green-600 h-2 rounded-full transition-all"
                                      style={{ width: `${idea.metrics.feasibility}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-semibold text-green-600 dark:text-green-400">
                                    {idea.metrics.feasibility}%
                                  </span>
                                </div>
                              </div>
                              <div className="text-center">
                                <div className="text-xs text-gray-500 dark:text-gray-400 mb-1">
                                  Влияние
                                </div>
                                <div className="flex items-center justify-center gap-1">
                                  <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                                    <div 
                                      className="bg-purple-600 h-2 rounded-full transition-all"
                                      style={{ width: `${idea.metrics.impact}%` }}
                                    />
                                  </div>
                                  <span className="text-xs font-semibold text-purple-600 dark:text-purple-400">
                                    {idea.metrics.impact}%
                                  </span>
                                </div>
                              </div>
                            </div>
                          )}

                          {/* Additional Info */}
                          {idea.reasoning && (
                            <details className="mt-3">
                              <summary className="text-sm font-medium text-indigo-600 dark:text-indigo-400 cursor-pointer hover:text-indigo-700 dark:hover:text-indigo-300">
                                Почему эта идея?
                              </summary>
                              <p className="mt-2 text-sm text-gray-600 dark:text-gray-400 pl-4 border-l-2 border-indigo-200 dark:border-indigo-800">
                                {idea.reasoning}
                              </p>
                            </details>
                          )}
                        </div>
                      </div>
                    )
                  })}
                </div>

                {/* Empty state */}
                {generatedIdeas.length === 0 && (
                  <div className="text-center py-12">
                    <div className="w-16 h-16 bg-gray-100 dark:bg-gray-700 rounded-full flex items-center justify-center mx-auto mb-4">
                      <SparklesIcon className="w-8 h-8 text-gray-400" />
                    </div>
                    <p className="text-gray-600 dark:text-gray-400">
                      Не удалось сгенерировать идеи. Попробуйте изменить параметры.
                    </p>
                    <button
                      onClick={handleRegenerate}
                      className="mt-4 px-6 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                    >
                      Попробовать снова
                    </button>
                  </div>
                )}
              </div>
            )}
          </div>

          {/* Footer */}
          {step !== 2 && (
            <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
              <div className="flex items-center justify-between">
                {/* Left side */}
                <div>
                  {step === 3 && (
                    <p className="text-sm text-gray-600 dark:text-gray-400">
                      Выбрано: <span className="font-semibold text-indigo-600 dark:text-indigo-400">
                        {selectedIdeas.length}
                      </span> из {generatedIdeas.length}
                    </p>
                  )}
                </div>

                {/* Right side */}
                <div className="flex gap-3">
                  <button
                    type="button"
                    onClick={step === 1 ? onClose : handleRegenerate}
                    className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                  >
                    {step === 1 ? 'Отмена' : 'Назад'}
                  </button>

                  {step === 1 && (
                    <button
                      type="button"
                      onClick={handleGenerate}
                      disabled={!formData.topic.trim() || loading}
                      className="px-6 py-2 text-sm font-medium text-white bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-700 hover:to-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-all flex items-center gap-2"
                    >
                      <SparklesIcon className="w-5 h-5" />
                      Сгенерировать идеи
                    </button>
                  )}

                  {step === 3 && (
                    <button
                      type="button"
                      onClick={handleSaveIdeas}
                      disabled={selectedIdeas.length === 0 || loading}
                      className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
                    >
                      {loading ? (
                        <>
                          <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                          Сохранение...
                        </>
                      ) : (
                        <>
                          <DocumentDuplicateIcon className="w-5 h-5" />
                          Сохранить выбранные ({selectedIdeas.length})
                        </>
                      )}
                    </button>
                  )}
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </div>
  )
}