import { NavLink } from 'react-router-dom'
import type { ReactNode } from 'react'

type Props = {
  onSignOut: () => void
  children: ReactNode
}

const navClass = ({ isActive }: { isActive: boolean }) =>
  `rounded-lg px-3 py-2 text-sm font-medium transition ${isActive ? 'bg-white text-brand-900' : 'text-white/80 hover:bg-white/10 hover:text-white'}`

export default function AppShell({ onSignOut, children }: Props) {
  return (
    <div className="min-h-screen bg-slate-100">
      <aside className="sticky top-0 z-20 border-b border-white/10 bg-brand-900 text-white shadow-md">
        <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 md:flex-row md:items-center md:justify-between md:px-8">
          <div>
            <p className="text-xs uppercase tracking-[0.3em] text-brand-100">EduPredict AI</p>
            <h1 className="text-2xl font-bold">Student Risk Intelligence</h1>
          </div>
          <nav aria-label="Primary" className="flex flex-wrap items-center gap-2">
            <NavLink to="/" end className={navClass}>
              Dashboard
            </NavLink>
            <NavLink to="/students" className={navClass}>
              Students
            </NavLink>
            <NavLink to="/predict" className={navClass}>
              Predict
            </NavLink>
            <NavLink to="/insights" className={navClass}>
              Model Insights
            </NavLink>
            <button
              type="button"
              onClick={onSignOut}
              className="rounded-lg border border-white/20 px-3 py-2 text-sm font-medium text-white hover:bg-white/10"
            >
              Sign out
            </button>
          </nav>
        </div>
      </aside>

      <main className="mx-auto max-w-7xl px-4 py-6 md:px-8">{children}</main>
    </div>
  )
}
