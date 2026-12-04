import { Link } from 'react-router-dom'
import { ArrowLeftIcon, MagnifyingGlassIcon } from '@heroicons/react/24/outline'
import Logo from '../components/Logo'

export default function NotFoundPage() {
  return (
    <div className="relative flex min-h-screen flex-col items-center justify-center overflow-hidden bg-[#f6f7fb] p-6 text-center dark:bg-[#070b16]">
      <div className="pointer-events-none absolute inset-0 bg-dots opacity-40 dark:opacity-10" />
      <div className="pointer-events-none absolute left-1/2 top-1/2 h-[420px] w-[420px] -translate-x-1/2 -translate-y-1/2 rounded-full bg-brand-500/10 blur-3xl dark:bg-brand-500/15" />

      <div className="relative flex flex-col items-center">
        <Logo />
        <div className="relative mt-10">
          <span className="font-display text-[110px] font-extrabold leading-none tracking-tighter gradient-text sm:text-[150px]">
            404
          </span>
          <span className="absolute -right-6 -top-2 flex h-12 w-12 rotate-12 items-center justify-center rounded-2xl bg-gradient-to-br from-brand-500 to-violet-600 text-white shadow-glow">
            <MagnifyingGlassIcon className="h-6 w-6" />
          </span>
        </div>
        <h1 className="mt-2 font-display text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          Страница не найдена
        </h1>
        <p className="mt-2 max-w-sm text-sm leading-relaxed text-slate-500 dark:text-slate-400">
          Возможно, ссылка устарела или страница была перемещена. Вернитесь на дашборд
          и продолжите работу с идеями.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-2">
          <Link to="/dashboard" className="btn btn-primary">
            <ArrowLeftIcon className="h-4 w-4" /> На дашборд
          </Link>
          <Link to="/ideas" className="btn btn-secondary">К идеям</Link>
        </div>
      </div>
    </div>
  )
}
