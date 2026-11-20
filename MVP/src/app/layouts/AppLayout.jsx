import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { X } from 'lucide-react'
import { DemoBanner } from '@/components/layout/DemoBanner'
import { Sidebar } from '@/components/layout/Sidebar'
import { Topbar } from '@/components/layout/Topbar'
import { IconButton } from '@/components/ui'

/**
 * Área autenticada: sidebar fixa (≥ 1024 px) ou gaveta (< 1024 px), topbar e banner de demonstração.
 * A guarda de sessão (RequireAuth) envolve este layout nas rotas.
 */
export function AppLayout() {
  // A gaveta fecha-se ao navegar (onNavigate da Sidebar), no fundo escuro ou com Escape
  const [drawerOpen, setDrawerOpen] = useState(false)

  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (event) => event.key === 'Escape' && setDrawerOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  return (
    <div className="min-h-dvh bg-surface">
      <a
        href="#conteudo"
        className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-lg focus:bg-primary focus:px-3 focus:py-2 focus:text-sm focus:text-on-primary"
      >
        Saltar para o conteúdo
      </a>

      {/* Sidebar fixa em ecrãs largos */}
      <Sidebar className="fixed inset-y-0 left-0 z-30 hidden lg:flex" />

      {/* Gaveta em ecrãs estreitos */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-40 lg:hidden"
          id="app-drawer"
          role="dialog"
          aria-modal="true"
          aria-label="Menu"
        >
          <button
            type="button"
            className="absolute inset-0 bg-on-surface/30"
            aria-label="Fechar menu"
            tabIndex={-1}
            onClick={() => setDrawerOpen(false)}
          />
          <div className="relative h-full w-72 max-w-[85vw]">
            <Sidebar className="w-full" onNavigate={() => setDrawerOpen(false)} />
            <IconButton
              label="Fechar menu"
              className="absolute top-4 right-3"
              onClick={() => setDrawerOpen(false)}
            >
              <X />
            </IconButton>
          </div>
        </div>
      )}

      <div className="lg:ml-72">
        <DemoBanner />
        <Topbar menuOpen={drawerOpen} onOpenMenu={() => setDrawerOpen(true)} />
        <main
          id="conteudo"
          tabIndex={-1}
          className="px-4 py-6 outline-none sm:px-6 lg:px-8 lg:py-8"
        >
          <div className="mx-auto max-w-6xl">
            <Outlet />
          </div>
        </main>
      </div>
    </div>
  )
}
