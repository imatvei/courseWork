export const IDEA_CATEGORIES = [
  { value: 'innovation', label: 'Инновация' },
  { value: 'improvement', label: 'Улучшение' },
  { value: 'feature', label: 'Функция' },
  { value: 'product', label: 'Продукт' },
]

export const IDEA_STATUS_LABELS = {
  draft: 'Черновик',
  submitted: 'Отправлена',
  under_review: 'На рассмотрении',
  approved: 'Одобрена',
  rejected: 'Отклонена',
  implemented: 'Реализована',
}

export const PROJECT_STATUS_LABELS = {
  planning: 'Планирование',
  active: 'В работе',
  on_hold: 'Приостановлен',
  completed: 'Завершён',
  cancelled: 'Отменён',
}

export const STATUS_COLORS = {
  draft: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  submitted: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200',
  under_review: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-200',
  approved: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200',
  rejected: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200',
  implemented: 'bg-purple-100 text-purple-700 dark:bg-purple-900/50 dark:text-purple-200',
  planning: 'bg-gray-100 text-gray-700 dark:bg-gray-700 dark:text-gray-200',
  active: 'bg-emerald-100 text-emerald-700 dark:bg-emerald-900/50 dark:text-emerald-200',
  on_hold: 'bg-amber-100 text-amber-700 dark:bg-amber-900/50 dark:text-amber-200',
  completed: 'bg-blue-100 text-blue-700 dark:bg-blue-900/50 dark:text-blue-200',
  cancelled: 'bg-red-100 text-red-700 dark:bg-red-900/50 dark:text-red-200',
}

export function formatDate(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('ru-RU', {
    day: '2-digit',
    month: '2-digit',
    year: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
  })
}

export function categoryLabel(value) {
  return IDEA_CATEGORIES.find((c) => c.value === value)?.label || value || 'Без категории'
}
