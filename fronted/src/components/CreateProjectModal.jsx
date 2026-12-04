import { useState, useEffect } from 'react'
import { XMarkIcon, SparklesIcon, PlusIcon, TrashIcon } from '@heroicons/react/24/outline'
import { useNotification } from '../contexts/NotificationContext'
import api from '../services/api'

export default function CreateProjectModal({ isOpen, onClose, onSuccess, editProject = null }) {
  const { showNotification } = useNotification()
  const [loading, setLoading] = useState(false)
  const [step, setStep] = useState(1)
  
  // Form state
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    category: '',
    status: 'planning',
    priority: 'medium',
    tags: [],
    team_members: [],
    start_date: '',
    end_date: '',
    budget: '',
    goals: ['']
  })

  const [newTag, setNewTag] = useState('')
  const [newMember, setNewMember] = useState('')
  const [errors, setErrors] = useState({})

  // Заполнение формы при редактировании
  useEffect(() => {
    if (editProject) {
      setFormData({
        title: editProject.title || '',
        description: editProject.description || '',
        category: editProject.category || '',
        status: editProject.status || 'planning',
        priority: editProject.priority || 'medium',
        tags: editProject.tags || [],
        team_members: editProject.team_members || [],
        start_date: editProject.start_date || '',
        end_date: editProject.end_date || '',
        budget: editProject.budget || '',
        goals: editProject.goals || ['']
      })
    } else {
      resetForm()
    }
  }, [editProject, isOpen])

  const resetForm = () => {
    setFormData({
      title: '',
      description: '',
      category: '',
      status: 'planning',
      priority: 'medium',
      tags: [],
      team_members: [],
      start_date: '',
      end_date: '',
      budget: '',
      goals: ['']
    })
    setErrors({})
    setStep(1)
  }

  // Обработка изменения полей
  const handleChange = (e) => {
    const { name, value } = e.target
    setFormData(prev => ({
      ...prev,
      [name]: value
    }))
    // Очистка ошибки для поля
    if (errors[name]) {
      setErrors(prev => ({ ...prev, [name]: '' }))
    }
  }

  // Добавление тега
  const handleAddTag = () => {
    if (newTag.trim() && !formData.tags.includes(newTag.trim())) {
      setFormData(prev => ({
        ...prev,
        tags: [...prev.tags, newTag.trim()]
      }))
      setNewTag('')
    }
  }

  // Удаление тега
  const handleRemoveTag = (tagToRemove) => {
    setFormData(prev => ({
      ...prev,
      tags: prev.tags.filter(tag => tag !== tagToRemove)
    }))
  }

  // Добавление цели
  const handleAddGoal = () => {
    setFormData(prev => ({
      ...prev,
      goals: [...prev.goals, '']
    }))
  }

  // Изменение цели
  const handleGoalChange = (index, value) => {
    const newGoals = [...formData.goals]
    newGoals[index] = value
    setFormData(prev => ({
      ...prev,
      goals: newGoals
    }))
  }

  // Удаление цели
  const handleRemoveGoal = (index) => {
    setFormData(prev => ({
      ...prev,
      goals: prev.goals.filter((_, i) => i !== index)
    }))
  }

  // Валидация
  const validateForm = () => {
    const newErrors = {}

    if (!formData.title.trim()) {
      newErrors.title = 'Название обязательно'
    }

    if (!formData.description.trim()) {
      newErrors.description = 'Описание обязательно'
    }

    if (!formData.category) {
      newErrors.category = 'Выберите категорию'
    }

    if (formData.start_date && formData.end_date) {
      if (new Date(formData.start_date) > new Date(formData.end_date)) {
        newErrors.end_date = 'Дата окончания должна быть позже даты начала'
      }
    }

    setErrors(newErrors)
    return Object.keys(newErrors).length === 0
  }

  // Отправка формы
  const handleSubmit = async (e) => {
    e.preventDefault()

    if (!validateForm()) {
      showNotification('Пожалуйста, заполните все обязательные поля', 'error')
      return
    }

    try {
      setLoading(true)

      // Очистка пустых целей
      const cleanedGoals = formData.goals.filter(goal => goal.trim() !== '')

      const projectData = {
        ...formData,
        goals: cleanedGoals,
        budget: formData.budget ? parseFloat(formData.budget) : null
      }

      let response
      if (editProject) {
        response = await api.put(`/projects/${editProject.project_id}`, projectData)
        showNotification('Проект обновлён', 'success')
      } else {
        response = await api.post('/projects', projectData)
        showNotification('Проект создан', 'success')
      }

      if (onSuccess) {
        onSuccess(response.data)
      }

      resetForm()
      onClose()
    } catch (error) {
      console.error('Error saving project:', error)
      showNotification(
        error.response?.data?.detail || 'Ошибка сохранения проекта',
        'error'
      )
    } finally {
      setLoading(false)
    }
  }

  // Генерация AI
  const handleGenerateWithAI = async () => {
    try {
      setLoading(true)
      const response = await api.post('/ai/generate-project', {
        title: formData.title,
        description: formData.description
      })

      setFormData(prev => ({
        ...prev,
        ...response.data,
        tags: [...prev.tags, ...(response.data.tags || [])]
      }))

      showNotification('Проект дополнен с помощью AI', 'success')
    } catch (error) {
      showNotification('Ошибка генерации AI', 'error')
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
          <div className="sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-200 dark:border-gray-700 px-6 py-4 z-10">
            <div className="flex items-center justify-between">
              <h2 className="text-2xl font-bold text-gray-900 dark:text-white">
                {editProject ? 'Редактировать проект' : 'Создать новый проект'}
              </h2>
              <button
                onClick={onClose}
                className="p-2 text-gray-400 hover:text-gray-600 dark:hover:text-gray-300 rounded-lg hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
              >
                <XMarkIcon className="w-6 h-6" />
              </button>
            </div>

            {/* Progress Steps */}
            <div className="flex items-center gap-2 mt-4">
              {[1, 2, 3].map((s) => (
                <div key={s} className="flex-1">
                  <div className={`h-2 rounded-full transition-all ${
                    s <= step 
                      ? 'bg-indigo-600' 
                      : 'bg-gray-200 dark:bg-gray-700'
                  }`} />
                </div>
              ))}
            </div>
            <div className="flex justify-between mt-2 text-xs text-gray-600 dark:text-gray-400">
              <span>Основное</span>
              <span>Детали</span>
              <span>Настройки</span>
            </div>
          </div>

          {/* Body */}
          <form onSubmit={handleSubmit} className="overflow-y-auto max-h-[calc(90vh-180px)]">
            <div className="p-6">
              {/* Step 1: Основная информация */}
              {step === 1 && (
                <div className="space-y-5">
                  {/* Название */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Название проекта <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      name="title"
                      value={formData.title}
                      onChange={handleChange}
                      placeholder="Введите название проекта"
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${
                        errors.title ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                    />
                    {errors.title && (
                      <p className="mt-1 text-sm text-red-500">{errors.title}</p>
                    )}
                  </div>

                  {/* Описание */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Описание <span className="text-red-500">*</span>
                    </label>
                    <textarea
                      name="description"
                      value={formData.description}
                      onChange={handleChange}
                      rows={4}
                      placeholder="Опишите ваш проект подробно..."
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white resize-none ${
                        errors.description ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                    />
                    {errors.description && (
                      <p className="mt-1 text-sm text-red-500">{errors.description}</p>
                    )}
                  </div>

                  {/* AI Generation Button */}
                  {formData.title && formData.description && (
                    <button
                      type="button"
                      onClick={handleGenerateWithAI}
                      disabled={loading}
                      className="w-full flex items-center justify-center gap-2 px-4 py-3 bg-gradient-to-r from-purple-600 to-indigo-600 text-white rounded-lg hover:from-purple-700 hover:to-indigo-700 transition-all disabled:opacity-50"
                    >
                      <SparklesIcon className="w-5 h-5" />
                      Дополнить с помощью AI
                    </button>
                  )}

                  {/* Категория */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Категория <span className="text-red-500">*</span>
                    </label>
                    <select
                      name="category"
                      value={formData.category}
                      onChange={handleChange}
                      className={`w-full px-4 py-3 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${
                        errors.category ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                      }`}
                    >
                      <option value="">Выберите категорию</option>
                      <option value="technology">Технологии</option>
                      <option value="business">Бизнес</option>
                      <option value="education">Образование</option>
                      <option value="healthcare">Здравоохранение</option>
                      <option value="finance">Финансы</option>
                      <option value="entertainment">Развлечения</option>
                      <option value="social">Социальные проекты</option>
                      <option value="other">Другое</option>
                    </select>
                    {errors.category && (
                      <p className="mt-1 text-sm text-red-500">{errors.category}</p>
                    )}
                  </div>

                  {/* Теги */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Теги
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="text"
                        value={newTag}
                        onChange={(e) => setNewTag(e.target.value)}
                        onKeyPress={(e) => e.key === 'Enter' && (e.preventDefault(), handleAddTag())}
                        placeholder="Добавить тег"
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={handleAddTag}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        Добавить
                      </button>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {formData.tags.map((tag, index) => (
                        <span
                          key={index}
                          className="inline-flex items-center gap-1 px-3 py-1 bg-indigo-100 dark:bg-indigo-900/30 text-indigo-700 dark:text-indigo-300 rounded-full text-sm"
                        >
                          #{tag}
                          <button
                            type="button"
                            onClick={() => handleRemoveTag(tag)}
                            className="text-indigo-600 dark:text-indigo-400 hover:text-indigo-800 dark:hover:text-indigo-200"
                          >
                            <XMarkIcon className="w-4 h-4" />
                          </button>
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              )}

              {/* Step 2: Детали проекта */}
              {step === 2 && (
                <div className="space-y-5">
                  {/* Цели проекта */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Цели проекта
                    </label>
                    <div className="space-y-2">
                      {formData.goals.map((goal, index) => (
                        <div key={index} className="flex gap-2">
                          <input
                            type="text"
                            value={goal}
                            onChange={(e) => handleGoalChange(index, e.target.value)}
                            placeholder={`Цель ${index + 1}`}
                            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                          />
                          {formData.goals.length > 1 && (
                            <button
                              type="button"
                              onClick={() => handleRemoveGoal(index)}
                              className="p-2 text-red-600 hover:bg-red-50 dark:hover:bg-red-900/20 rounded-lg transition-colors"
                            >
                              <TrashIcon className="w-5 h-5" />
                            </button>
                          )}
                        </div>
                      ))}
                      <button
                        type="button"
                        onClick={handleAddGoal}
                        className="w-full flex items-center justify-center gap-2 px-4 py-2 border-2 border-dashed border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 rounded-lg hover:border-indigo-500 hover:text-indigo-600 dark:hover:text-indigo-400 transition-colors"
                      >
                        <PlusIcon className="w-5 h-5" />
                        Добавить цель
                      </button>
                    </div>
                  </div>

                  {/* Даты */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Дата начала
                      </label>
                      <input
                        type="date"
                        name="start_date"
                        value={formData.start_date}
                        onChange={handleChange}
                        className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      />
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                        Дата окончания
                      </label>
                      <input
                        type="date"
                        name="end_date"
                        value={formData.end_date}
                        onChange={handleChange}
                        className={`w-full px-4 py-2 border rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white ${
                          errors.end_date ? 'border-red-500' : 'border-gray-300 dark:border-gray-600'
                        }`}
                      />
                      {errors.end_date && (
                        <p className="mt-1 text-sm text-red-500">{errors.end_date}</p>
                      )}
                    </div>
                  </div>

                  {/* Бюджет */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Бюджет (₽)
                    </label>
                    <input
                      type="number"
                      name="budget"
                      value={formData.budget}
                      onChange={handleChange}
                      placeholder="0"
                      min="0"
                      step="1000"
                      className="w-full px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    />
                  </div>
                </div>
              )}

              {/* Step 3: Настройки */}
              {step === 3 && (
                <div className="space-y-5">
                  {/* Статус */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Статус проекта
                    </label>
                    <select
                      name="status"
                      value={formData.status}
                      onChange={handleChange}
                      className="w-full px-4 py-3 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                    >
                      <option value="planning">Планирование</option>
                      <option value="in_progress">В работе</option>
                      <option value="on_hold">Приостановлен</option>
                      <option value="completed">Завершён</option>
                      <option value="cancelled">Отменён</option>
                    </select>
                  </div>

                  {/* Приоритет */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Приоритет
                    </label>
                    <div className="grid grid-cols-3 gap-3">
                      {[
                        { value: 'low', label: 'Низкий', color: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-300' },
                        { value: 'medium', label: 'Средний', color: 'bg-yellow-100 text-yellow-700 dark:bg-yellow-900/30 dark:text-yellow-400' },
                        { value: 'high', label: 'Высокий', color: 'bg-red-100 text-red-700 dark:bg-red-900/30 dark:text-red-400' }
                      ].map((priority) => (
                        <button
                          key={priority.value}
                          type="button"
                          onClick={() => setFormData(prev => ({ ...prev, priority: priority.value }))}
                          className={`px-4 py-3 rounded-lg border-2 font-medium transition-all ${
                            formData.priority === priority.value
                              ? `${priority.color} border-current`
                              : 'border-gray-300 dark:border-gray-600 text-gray-600 dark:text-gray-400 hover:border-gray-400'
                          }`}
                        >
                          {priority.label}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Команда */}
                  <div>
                    <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-2">
                      Члены команды (email)
                    </label>
                    <div className="flex gap-2 mb-2">
                      <input
                        type="email"
                        value={newMember}
                        onChange={(e) => setNewMember(e.target.value)}
                        onKeyPress={(e) => {
                          if (e.key === 'Enter') {
                            e.preventDefault()
                            if (newMember.trim() && !formData.team_members.includes(newMember.trim())) {
                              setFormData(prev => ({
                                ...prev,
                                team_members: [...prev.team_members, newMember.trim()]
                              }))
                              setNewMember('')
                            }
                          }
                        }}
                        placeholder="email@example.com"
                        className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 rounded-lg focus:ring-2 focus:ring-indigo-500 focus:border-transparent bg-white dark:bg-gray-900 text-gray-900 dark:text-white"
                      />
                      <button
                        type="button"
                        onClick={() => {
                          if (newMember.trim() && !formData.team_members.includes(newMember.trim())) {
                            setFormData(prev => ({
                              ...prev,
                              team_members: [...prev.team_members, newMember.trim()]
                            }))
                            setNewMember('')
                          }
                        }}
                        className="px-4 py-2 bg-indigo-600 text-white rounded-lg hover:bg-indigo-700 transition-colors"
                      >
                        Добавить
                      </button>
                    </div>
                    <div className="space-y-2">
                      {formData.team_members.map((member, index) => (
                        <div
                          key={index}
                          className="flex items-center justify-between px-4 py-2 bg-gray-50 dark:bg-gray-900 rounded-lg"
                        >
                          <span className="text-sm text-gray-700 dark:text-gray-300">{member}</span>
                          <button
                            type="button"
                            onClick={() => {
                              setFormData(prev => ({
                                ...prev,
                                team_members: prev.team_members.filter((_, i) => i !== index)
                              }))
                            }}
                            className="text-red-600 hover:text-red-700 dark:text-red-400 dark:hover:text-red-300"
                          >
                            <XMarkIcon className="w-5 h-5" />
                          </button>
                        </div>
                      ))}
                      {formData.team_members.length === 0 && (
                        <p className="text-sm text-gray-500 dark:text-gray-400 text-center py-4">
                          Пока нет членов команды
                        </p>
                      )}
                    </div>
                  </div>

                  {/* Сводка */}
                  <div className="p-4 bg-indigo-50 dark:bg-indigo-900/20 rounded-lg border border-indigo-200 dark:border-indigo-800">
                    <h4 className="font-semibold text-indigo-900 dark:text-indigo-300 mb-3">
                      📋 Сводка проекта
                    </h4>
                    <dl className="space-y-2 text-sm">
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Название:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">{formData.title || '—'}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Категория:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">{formData.category || '—'}</dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Статус:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">
                          {formData.status === 'planning' && 'Планирование'}
                          {formData.status === 'in_progress' && 'В работе'}
                          {formData.status === 'on_hold' && 'Приостановлен'}
                          {formData.status === 'completed' && 'Завершён'}
                          {formData.status === 'cancelled' && 'Отменён'}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Приоритет:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">
                          {formData.priority === 'low' && '🟢 Низкий'}
                          {formData.priority === 'medium' && '🟡 Средний'}
                          {formData.priority === 'high' && '🔴 Высокий'}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Бюджет:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">
                          {formData.budget ? `${parseInt(formData.budget).toLocaleString('ru-RU')} ₽` : '—'}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Команда:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">
                          {formData.team_members.length} чел.
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Целей:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">
                          {formData.goals.filter(g => g.trim()).length}
                        </dd>
                      </div>
                      <div className="flex justify-between">
                        <dt className="text-gray-600 dark:text-gray-400">Тегов:</dt>
                        <dd className="font-medium text-gray-900 dark:text-white">
                          {formData.tags.length}
                        </dd>
                      </div>
                    </dl>
                  </div>
                </div>
              )}
            </div>
          </form>

          {/* Footer */}
          <div className="sticky bottom-0 bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 px-6 py-4">
            <div className="flex items-center justify-between">
              {/* Назад */}
              <button
                type="button"
                onClick={() => setStep(Math.max(1, step - 1))}
                disabled={step === 1}
                className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors disabled:opacity-50 disabled:cursor-not-allowed"
              >
                Назад
              </button>

              {/* Счётчик шагов */}
              <span className="text-sm text-gray-500 dark:text-gray-400">
                Шаг {step} из 3
              </span>

              {/* Далее / Создать */}
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={onClose}
                  className="px-4 py-2 text-sm font-medium text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 rounded-lg transition-colors"
                >
                  Отмена
                </button>
                
                {step < 3 ? (
                  <button
                    type="button"
                    onClick={() => setStep(step + 1)}
                    className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 rounded-lg transition-colors"
                  >
                    Далее
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleSubmit}
                    disabled={loading}
                    className="px-6 py-2 text-sm font-medium text-white bg-indigo-600 hover:bg-indigo-700 disabled:opacity-50 disabled:cursor-not-allowed rounded-lg transition-colors flex items-center gap-2"
                  >
                    {loading ? (
                      <>
                        <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                        Сохранение...
                      </>
                    ) : (
                      editProject ? 'Сохранить изменения' : 'Создать проект'
                    )}
                  </button>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
