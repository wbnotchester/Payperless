import { useState } from 'react'
import { Link, useNavigate } from 'react-router'
import { Menu, Plus, Search } from 'lucide-react'
import { Button, IconButton, Input, Logo } from '@/components/ui'
import { UserMenu } from './UserMenu'

/**
 * Barra superior da área autenticada: pesquisa (vai para o arquivo com ?q=),
 * carregar documento e menu do utilizador. Em ecrãs estreitos mostra o botão da gaveta.
 */
export function Topbar({ onOpenMenu, menuOpen }) {
  const navigate = useNavigate()
  const [query, setQuery] = useState('')

  function handleSearch(event) {
    event.preventDefault()
    const q = query.trim()
    navigate(q ? `/app/documents?q=${encodeURIComponent(q)}` : '/app/documents')
  }

  return (
    <header className="sticky top-0 z-20 flex h-16 items-center gap-3 bg-surface-container-lowest/75 px-4 shadow-[0_1px_0_rgb(191_199_210/0.3)] backdrop-blur sm:px-6 lg:px-8">
      <IconButton
        label="Abrir menu"
        className="lg:hidden"
        aria-expanded={menuOpen}
        aria-controls="app-drawer"
        onClick={onOpenMenu}
      >
        <Menu />
      </IconButton>
      <Link
        to="/app/dashboard"
        className="rounded-md lg:hidden"
        aria-label="Payperless, ir para o painel"
      >
        <Logo variant="mark" size="sm" />
      </Link>

      <form role="search" onSubmit={handleSearch} className="hidden max-w-md flex-1 md:block">
        <label htmlFor="pesquisa-global" className="sr-only">
          Pesquisar documentos
        </label>
        <Input
          id="pesquisa-global"
          type="search"
          icon={Search}
          placeholder="Pesquisar por entidade, tipo, categoria…"
          value={query}
          onChange={(event) => setQuery(event.target.value)}
        />
      </form>

      <div className="ml-auto flex items-center gap-2 sm:gap-3">
        <Button as={Link} to="/app/upload" className="px-3 sm:px-4">
          <Plus className="size-4" aria-hidden="true" />
          <span className="sr-only sm:not-sr-only">Carregar documento</span>
        </Button>
        <UserMenu />
      </div>
    </header>
  )
}
