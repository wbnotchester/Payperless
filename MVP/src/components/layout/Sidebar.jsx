import { NavLink } from 'react-router'
import { FolderOpen, LayoutDashboard, ScanLine } from 'lucide-react'
import { Logo } from '@/components/ui'
import { cn } from '@/lib/cn'

const APP_NAV = [
  { to: '/app/dashboard', label: 'Painel', icon: LayoutDashboard },
  { to: '/app/documents', label: 'Documentos', icon: FolderOpen },
  { to: '/app/upload', label: 'Carregar', icon: ScanLine },
]

/** Navegação lateral da área autenticada. */
export function Sidebar({ onNavigate, className }) {
  return (
    <aside
      className={cn(
        'flex h-full w-72 flex-col gap-6 bg-surface-container-lowest px-4 py-5 shadow-[1px_0_0_rgb(191_199_210/0.3)]',
        className,
      )}
    >
      <NavLink
        to="/app/dashboard"
        onClick={onNavigate}
        className="rounded-lg px-2 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
      >
        <Logo tagline="Gestão documental" />
      </NavLink>

      <nav aria-label="Principal">
        <ul className="flex flex-col gap-1">
          {APP_NAV.map(({ to, label, icon: Icon }) => (
            <li key={to}>
              <NavLink
                to={to}
                onClick={onNavigate}
                className={({ isActive }) =>
                  cn(
                    'flex h-10 items-center gap-3 rounded-lg px-3 text-sm transition',
                    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                    isActive
                      ? 'bg-primary-container font-semibold text-white'
                      : 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
                  )
                }
              >
                <Icon className="size-[18px]" strokeWidth={1.75} aria-hidden="true" />
                {label}
              </NavLink>
            </li>
          ))}
        </ul>
      </nav>

      <p className="mt-auto rounded-lg bg-surface-container-low px-3 py-2.5 text-xs text-on-surface-variant">
        Projeto académico · ISCTE
      </p>
    </aside>
  )
}
