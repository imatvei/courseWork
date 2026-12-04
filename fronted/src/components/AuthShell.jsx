import {
  ChartBarIcon,
  CheckCircleIcon,
  SparklesIcon,
  UserGroupIcon,
} from '@heroicons/react/24/outline'
import Logo from './Logo'

const FEATURES = [
  {
    icon: SparklesIcon,
    title: 'AI-генерация идей',
    text: 'GigaChat через cloud.ru предлагает концепции, риски и шаги реализации.',
  },
  {
    icon: ChartBarIcon,
    title: 'Аналитика и тренды',
    text: 'Вовлечённость, голоса и лучшие идеи — на одном экране.',
  },
  {
    icon: UserGroupIcon,
    title: 'Команды и проекты',
    text: 'Превращайте идеи в проекты и работайте вместе.',
  },
]

/**
 * Shared split-screen shell for the login and registration pages.
 */
export default function AuthShell({ eyebrow, title, subtitle, children, footer }) {
  return (
    <div className="relative min-h-screen bg-[#f6f7fb] lg:grid lg:grid-cols-[1.05fr_1fr] dark:bg-[#070b16]">
      {/* Marketing panel */}
      <aside className="relative hidden overflow-hidden bg-[#0b1020] p-10 text-white lg:flex lg:flex-col lg:justify-between xl:p-14">
        <div className="pointer-events-none absolute inset-0 bg-hero-mesh" />
        <div className="pointer-events-none absolute inset-0 bg-grid opacity-[0.35]" />
        <div className="pointer-events-none absolute -left-24 top-1/3 h-72 w-72 rounded-full bg-brand-600/30 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-24 right-0 h-80 w-80 rounded-full bg-fuchsia-600/20 blur-3xl" />

        <div className="relative">
          <Logo inverted subtitle="AI workspace для идей" />
        </div>

        <div className="relative max-w-xl py-12">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/[0.06] px-3 py-1.5 text-[11px] font-semibold uppercase tracking-[0.16em] text-white/70 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Корпоративная AI-платформа
          </span>
          <h1 className="mt-6 font-display text-[2.6rem] font-extrabold leading-[1.08] tracking-tight text-balance xl:text-[3rem]">
            Идеи, которые
            <br />
            <span className="bg-gradient-to-r from-brand-300 via-violet-300 to-fuchsia-300 bg-clip-text text-transparent">
              становятся проектами
            </span>
          </h1>
          <p className="mt-5 max-w-md text-[15px] leading-relaxed text-slate-300/90">
            Генерируйте концепции с помощью AI, оценивайте вовлечённость аудитории
            и доводите лучшие идеи до результата вместе с командой.
          </p>

          <ul className="mt-9 space-y-3.5">
            {FEATURES.map(({ icon: Icon, title: featureTitle, text }) => (
              <li key={featureTitle} className="flex gap-3">
                <span className="mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.06] text-brand-200">
                  <Icon className="h-[18px] w-[18px]" />
                </span>
                <div>
                  <p className="text-sm font-semibold text-white">{featureTitle}</p>
                  <p className="text-[13px] leading-relaxed text-slate-400">{text}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>

        <div className="relative flex items-center gap-6 border-t border-white/10 pt-6 text-xs text-slate-400">
          <span className="inline-flex items-center gap-2">
            <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
            Работает без внешних ключей
          </span>
          <span className="inline-flex items-center gap-2">
            <CheckCircleIcon className="h-4 w-4 text-emerald-400" />
            PostgreSQL + FastAPI
          </span>
        </div>
      </aside>

      {/* Form panel */}
      <main className="flex min-h-screen items-center justify-center px-4 py-10 sm:px-8">
        <div className="w-full max-w-[440px]">
          <div className="mb-8 flex justify-center lg:hidden">
            <Logo />
          </div>

          <div className="card p-6 shadow-card sm:p-8">
            {eyebrow && <p className="eyebrow mb-2">{eyebrow}</p>}
            <h2 className="font-display text-2xl font-extrabold tracking-tight text-slate-900 dark:text-white">
              {title}
            </h2>
            {subtitle && <p className="mt-1.5 text-sm leading-relaxed text-slate-500 dark:text-slate-400">{subtitle}</p>}

            <div className="mt-7">{children}</div>
          </div>

          {footer && <div className="mt-6 text-center text-sm text-slate-600 dark:text-slate-400">{footer}</div>}

          <p className="mt-6 text-center text-[11px] uppercase tracking-[0.14em] text-slate-400 dark:text-slate-600">
            Idea Platform · СГТУ им. Гагарина Ю.А.
          </p>
        </div>
      </main>
    </div>
  )
}
