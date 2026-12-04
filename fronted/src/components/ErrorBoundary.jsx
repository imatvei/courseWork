import { Component } from 'react'

export default class ErrorBoundary extends Component {
  constructor(props) {
    super(props)
    this.state = { hasError: false, error: null }
  }

  static getDerivedStateFromError(error) {
    return { hasError: true, error }
  }

  componentDidCatch(error, info) {
    console.error('Ошибка интерфейса:', error, info)
  }

  handleReset = () => {
    this.setState({ hasError: false, error: null })
    window.location.href = '/'
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="flex min-h-screen items-center justify-center bg-gray-50 p-6 dark:bg-gray-900">
          <div className="w-full max-w-lg rounded-2xl border border-red-200 bg-white p-8 text-center shadow-lg dark:border-red-800 dark:bg-gray-800">
            <div className="mb-4 text-5xl">💥</div>
            <h1 className="mb-2 text-2xl font-bold text-gray-900 dark:text-white">
              Что-то пошло не так
            </h1>
            <p className="mb-6 text-gray-600 dark:text-gray-300">
              Произошла непредвиденная ошибка. Попробуйте перезагрузить приложение.
            </p>
            {this.state.error?.message && (
              <pre className="mb-6 overflow-auto rounded-lg bg-gray-100 p-3 text-left text-xs text-gray-700 dark:bg-gray-900 dark:text-gray-300">
                {this.state.error.message}
              </pre>
            )}
            <button
              type="button"
              onClick={this.handleReset}
              className="rounded-lg bg-indigo-600 px-5 py-2.5 font-medium text-white hover:bg-indigo-700"
            >
              На главную
            </button>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
