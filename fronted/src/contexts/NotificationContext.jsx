import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'
import {
  CheckCircleIcon,
  ExclamationTriangleIcon,
  InformationCircleIcon,
  XCircleIcon,
  XMarkIcon,
} from '@heroicons/react/24/outline'

const NotificationContext = createContext(null)

const STYLES = {
  success: {
    icon: CheckCircleIcon,
    iconClass: 'text-emerald-500',
    barClass: 'bg-emerald-500',
  },
  error: {
    icon: XCircleIcon,
    iconClass: 'text-red-500',
    barClass: 'bg-red-500',
  },
  warning: {
    icon: ExclamationTriangleIcon,
    iconClass: 'text-amber-500',
    barClass: 'bg-amber-500',
  },
  info: {
    icon: InformationCircleIcon,
    iconClass: 'text-sky-500',
    barClass: 'bg-sky-500',
  },
}

export function NotificationProvider({ children }) {
  const [notifications, setNotifications] = useState([])
  const counter = useRef(0)

  const dismiss = useCallback((id) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id))
  }, [])

  const showNotification = useCallback(
    (message, type = 'info', duration = 4000) => {
      const id = ++counter.current
      setNotifications((prev) => [...prev, { id, message, type }])
      if (duration > 0) {
        setTimeout(() => dismiss(id), duration)
      }
      return id
    },
    [dismiss],
  )

  const value = useMemo(
    () => ({
      notifications,
      showNotification,
      dismiss,
      success: (m, d) => showNotification(m, 'success', d),
      error: (m, d) => showNotification(m, 'error', d),
      warning: (m, d) => showNotification(m, 'warning', d),
      info: (m, d) => showNotification(m, 'info', d),
    }),
    [notifications, showNotification, dismiss],
  )

  return (
    <NotificationContext.Provider value={value}>
      {children}
      <div className="pointer-events-none fixed inset-x-4 top-4 z-[100] flex flex-col items-center gap-2 sm:left-auto sm:right-4 sm:items-end">
        {notifications.map((n) => {
          const style = STYLES[n.type] || STYLES.info
          const Icon = style.icon
          return (
            <div
              key={n.id}
              role="alert"
              className="pointer-events-auto flex w-full gap-3 overflow-hidden rounded-2xl border border-slate-200 bg-white p-3.5 pr-3 shadow-card animate-fade-up sm:w-80 dark:border-white/10 dark:bg-[#0d1424]"
            >
              <span className={`mt-0.5 shrink-0 ${style.iconClass}`}>
                <Icon className="h-5 w-5" />
              </span>
              <span className="flex-1 text-sm leading-relaxed text-slate-700 dark:text-slate-200">{n.message}</span>
              <button
                type="button"
                onClick={() => dismiss(n.id)}
                className="shrink-0 rounded-lg p-1 text-slate-400 transition hover:bg-slate-100 hover:text-slate-600 dark:hover:bg-white/10 dark:hover:text-slate-200"
                aria-label="Закрыть уведомление"
              >
                <XMarkIcon className="h-4 w-4" />
              </button>
            </div>
          )
        })}
      </div>
    </NotificationContext.Provider>
  )
}

export function useNotification() {
  const ctx = useContext(NotificationContext)
  if (!ctx) {
    throw new Error('useNotification must be used inside <NotificationProvider>')
  }
  return ctx
}

export default NotificationContext
