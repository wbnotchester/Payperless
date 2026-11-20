import { Link, Outlet } from 'react-router'
import { Button, Logo } from '@/components/ui'

/** Esqueleto do site público (landing). Navegação completa e PT/EN chegam com a landing. */
export function MarketingLayout() {
  return (
    <div className="flex min-h-dvh flex-col bg-white text-zinc-950">
      <header className="border-b border-zinc-200">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
          <Link
            to="/"
            className="rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
          >
            <Logo size="sm" />
          </Link>
          <Button as={Link} to="/login" variant="dark" size="sm">
            Entrar
          </Button>
        </div>
      </header>
      <main className="flex-1">
        <Outlet />
      </main>
      <footer className="border-t border-zinc-200 py-6 text-center text-xs text-zinc-500">
        Payperless · Projeto académico · ISCTE
      </footer>
    </div>
  )
}
