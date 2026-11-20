import { useEffect, useState } from 'react'
import { Outlet } from 'react-router'
import { Menu, X } from 'lucide-react'
import { Sidebar } from '@/components/layout/Sidebar'
import { IconButton, Logo } from '@/components/ui'

/**
 * Esqueleto da área autenticada: sidebar fixa (≥ 1024 px) ou gaveta (< 1024 px).
 * A topbar com pesquisa, o menu do utilizador e a guarda de sessão chegam no bloco M1.
 */
export function AppLayout() {
  // A gaveta fecha-se ao navegar (onNavigate da Sidebar), no fundo escuro ou com Escape
  const [drawerOpen, setDrawerOpen] = useState(false)

  // Escape fecha a gaveta
  useEffect(() => {
    if (!drawerOpen) return
    const onKey = (event) => event.key === 'Escape' && setDrawerOpen(false)
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [drawerOpen])

  return (
    <div className="min-h-dvh bg-surface">
      {/* Sidebar fixa em ecrãs largos */}
      <Sidebar className="fixed inset-y-0 left-0 hidden lg:flex" />

      {/* Barra superior em ecrãs estreitos */}
      <header className="sticky top-0 z-20 flex h-14 items-center justify-between bg-surface-container-lowest/80 px-4 backdrop-blur lg:hidden">
        <Logo size="sm" />
        <IconButton
          label="Abrir menu"
          aria-expanded={drawerOpen}
          aria-controls="app-drawer"
          onClick={() => setDrawerOpen(true)}
        >
          <Menu />
        </IconButton>
      </header>

      {/* Gaveta em ecrãs estreitos */}
      {drawerOpen && (
        <div
          className="fixed inset-0 z-30 lg:hidden"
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

      <main id="conteudo" className="px-4 py-6 sm:px-6 lg:ml-72 lg:px-8 lg:py-8">
        <div className="mx-auto max-w-6xl">
          <Outlet />
        </div>
      </main>
    </div>
  )
}
