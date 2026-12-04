import { createContext, useCallback, useContext, useMemo, useRef, useState } from 'react'

const NotificationContext = createContext(null)

const STYLES = {
  success: 'bg-emerald-50 border-emerald-200 text-emerald-800 dark:bg-emerald-900/40 dark:border-emerald-700 dark:text-emerald-100',
  error: 'bg-red-50 border-red-200 text-red-800 dark:bg-red-900/40 dark:border-red-700 dark:text-red-100',
  warning: 'bg-amber-50 border-amber-200 text-amber-800 dark:bg-amber-900/40 dark:border-amber-700 dark:text-amber-100',
  info: 'bg-blue-50 border-blue-200 text-blue-800 dark:bg-blue-900/40 dark:border-blue-700 dark:text-blue-100',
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
      <div className="fixed top-4 right-4 z-[100] flex w-80 flex-col gap-2">
        {notifications.map((n) => (
          <div
            key={n.id}
            role="alert"
            className={`flex items-start justify-between gap-3 rounded-xl border px-4 py-3 text-sm shadow-lg ${STYLES[n.type] || STYLES.info}`}
          >
            <span className="flex-1">{n.message}</span>
            <button
              type="button"
              onClick={() => dismiss(n.id)}
              className="text-lg leading-none opacity-60 hover:opacity-100"
              aria-label="Закрыть уведомление"
            >
              ×
            </button>
          </div>
        ))}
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
