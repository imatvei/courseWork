export default function LoadingSpinner({ 
  fullScreen = false, 
  size = 'md',
  text = 'Loading...' 
}) {
  // Размеры спиннера
  const sizes = {
    sm: 'w-8 h-8 border-2',
    md: 'w-12 h-12 border-3',
    lg: 'w-16 h-16 border-4',
    xl: 'w-20 h-20 border-4'
  }

  const spinnerClasses = `
    ${sizes[size]}
    border-indigo-200 
    border-t-indigo-600 
    dark:border-gray-600 
    dark:border-t-indigo-400
    rounded-full 
    animate-spin
  `

  // Полноэкранная версия
  if (fullScreen) {
    return (
      <div className="fixed inset-0 flex items-center justify-center bg-white dark:bg-gray-900 z-50">
        <div className="flex flex-col items-center gap-4">
          <div className={spinnerClasses}></div>
          {text && (
            <p className="text-gray-600 dark:text-gray-300 font-medium animate-pulse">
              {text}
            </p>
          )}
        </div>
      </div>
    )
  }

  // Обычная версия
  return (
    <div className="flex items-center justify-center p-8">
      <div className="flex flex-col items-center gap-3">
        <div className={spinnerClasses}></div>
        {text && (
          <p className="text-sm text-gray-600 dark:text-gray-400">
            {text}
          </p>
        )}
      </div>
    </div>
  )
}