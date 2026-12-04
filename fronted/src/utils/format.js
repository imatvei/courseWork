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
  draft: 'badge-neutral',
  submitted: 'badge-info',
  under_review: 'badge-warning',
  approved: 'badge-success',
  rejected: 'badge-danger',
  implemented: 'badge-brand',
  planning: 'badge-neutral',
  active: 'badge-success',
  on_hold: 'badge-warning',
  completed: 'badge-info',
  cancelled: 'badge-danger',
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
