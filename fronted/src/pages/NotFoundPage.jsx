import { Link } from 'react-router-dom'
import { ExclamationTriangleIcon } from '@heroicons/react/24/outline'

export default function NotFoundPage() {
  return (
    <div className="flex min-h-screen flex-col items-center justify-center bg-gray-50 p-6 text-center dark:bg-gray-950">
      <ExclamationTriangleIcon className="mb-4 h-16 w-16 text-indigo-500" />
      <h1 className="text-6xl font-black text-gray-900 dark:text-white">404</h1>
      <p className="mt-2 text-lg text-gray-600 dark:text-gray-300">Страница не найдена</p>
      <Link
        to="/dashboard"
        className="mt-6 rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
      >
        На дашборд
      </Link>
    </div>
  )
}
