import { useEffect, useId, useRef, useState } from 'react'
import { ChevronDown, LogOut } from 'lucide-react'
import { useAuth } from '@/features/auth/AuthContext'
import { cn } from '@/lib/cn'

function initials(name = '') {
  const parts = name.trim().split(/\s+/).filter(Boolean)
  if (!parts.length) return '?'
  const first = parts[0][0]
  const last = parts.length > 1 ? parts[parts.length - 1][0] : ''
  return (first + last).toUpperCase()
}

export function Avatar({ name, className }) {
  return (
    <span
      className={cn(
        'inline-flex size-9 shrink-0 items-center justify-center rounded-full bg-surface-container-high font-display text-sm font-bold text-primary',
        className,
      )}
      aria-hidden="true"
    >
      {initials(name)}
    </span>
  )
}

/** Menu do utilizador: nome, email e terminar sessão. */
export function UserMenu() {
  const { user, logout } = useAuth()
  const [open, setOpen] = useState(false)
  const [busy, setBusy] = useState(false)
  const buttonRef = useRef(null)
  const menuRef = useRef(null)
  const menuId = useId()

  // Fecha ao clicar fora ou com Escape; ao abrir, foca o primeiro item
  useEffect(() => {
    if (!open) return
    menuRef.current?.querySelector('[role="menuitem"]')?.focus()

    function onPointerDown(event) {
      if (!menuRef.current?.contains(event.target) && !buttonRef.current?.contains(event.target)) {
        setOpen(false)
      }
    }
    function onKeyDown(event) {
      if (event.key === 'Escape') {
        setOpen(false)
        buttonRef.current?.focus()
      }
    }
    document.addEventListener('pointerdown', onPointerDown)
    document.addEventListener('keydown', onKeyDown)
    return () => {
      document.removeEventListener('pointerdown', onPointerDown)
      document.removeEventListener('keydown', onKeyDown)
    }
  }, [open])

  if (!user) return null

  async function handleLogout() {
    setBusy(true)
    await logout()
  }

  return (
    <div className="relative">
      <button
        ref={buttonRef}
        type="button"
        aria-haspopup="menu"
        aria-expanded={open}
        aria-controls={open ? menuId : undefined}
        onClick={() => setOpen((v) => !v)}
        className="flex items-center gap-2 rounded-full p-0.5 pr-1 transition hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 sm:rounded-lg sm:pr-2"
      >
        <Avatar name={user.name} />
        <span className="hidden max-w-36 truncate text-sm font-semibold text-on-surface sm:block">
          {user.name}
        </span>
        <ChevronDown
          className="hidden size-4 text-on-surface-variant sm:block"
          aria-hidden="true"
        />
        <span className="sr-only sm:hidden">Menu de {user.name}</span>
      </button>

      {open && (
        <div
          ref={menuRef}
          id={menuId}
          role="menu"
          aria-label="Conta"
          className="absolute right-0 z-40 mt-2 w-64 rounded-xl bg-surface-container-lowest p-2 shadow-elevated ring-1 ring-outline-variant/30"
        >
          <div className="flex items-center gap-3 px-2 py-2">
            <Avatar name={user.name} />
            <div className="min-w-0">
              <p className="truncate text-sm font-semibold text-on-surface">{user.name}</p>
              <p className="truncate text-xs text-on-surface-variant">{user.email}</p>
            </div>
          </div>
          <div className="my-1 h-px bg-outline-variant/30" />
          <button
            type="button"
            role="menuitem"
            disabled={busy}
            onClick={handleLogout}
            className="flex w-full items-center gap-2 rounded-lg px-2 py-2 text-left text-sm text-on-surface transition hover:bg-surface-container-low focus-visible:bg-surface-container-low focus-visible:outline-none disabled:opacity-50"
          >
            <LogOut className="size-4 text-on-surface-variant" aria-hidden="true" />
            Terminar sessão
          </button>
        </div>
      )}
    </div>
  )
}
