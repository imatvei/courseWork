import { Component } from 'react'
import { ArrowPathIcon, ExclamationTriangleIcon } from '@heroicons/react/24/outline'
import Logo from './Logo'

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
        <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#f6f7fb] p-6 dark:bg-[#070b16]">
          <div className="pointer-events-none absolute inset-0 bg-dots opacity-40 dark:opacity-10" />
          <div className="relative w-full max-w-lg">
            <div className="mb-8 flex justify-center">
              <Logo />
            </div>
            <div className="card card-pad text-center">
              <span className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-2xl bg-red-50 text-red-500 dark:bg-red-500/10 dark:text-red-300">
                <ExclamationTriangleIcon className="h-7 w-7" />
              </span>
              <h1 className="font-display text-xl font-bold text-slate-900 dark:text-white">
                Что-то пошло не так
              </h1>
              <p className="mt-2 text-sm leading-relaxed text-slate-500 dark:text-slate-400">
                Произошла непредвиденная ошибка. Попробуйте перезагрузить приложение.
              </p>
              {this.state.error?.message && (
                <pre className="mt-4 max-h-32 overflow-auto rounded-xl bg-slate-100 p-3 text-left text-xs text-slate-600 dark:bg-white/[0.04] dark:text-slate-300">
                  {this.state.error.message}
                </pre>
              )}
              <button type="button" onClick={this.handleReset} className="btn btn-primary mt-6">
                <ArrowPathIcon className="h-4 w-4" /> На главную
              </button>
            </div>
          </div>
        </div>
      )
    }

    return this.props.children
  }
}
