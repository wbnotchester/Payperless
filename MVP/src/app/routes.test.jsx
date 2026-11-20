import { describe, expect, it } from 'vitest'
import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from './routes'
import { safeNext } from '@/features/auth/AuthContext'
import { api } from '@/services/api/client'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from '@/services/api/mock/seed'

const [ANA] = DEMO_ACCOUNTS

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

async function loginAsAna() {
  await api.auth.login(ANA.email, DEMO_PASSWORD)
}

describe('rotas públicas', () => {
  it('mostra a landing em /', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: /Menos papel/ })).toBeInTheDocument()
  })

  it('mostra o login em /login', () => {
    renderAt('/login')
    expect(screen.getByRole('heading', { name: /Bem-vindo de volta/ })).toBeInTheDocument()
  })

  it('mostra 404 em rotas desconhecidas', () => {
    renderAt('/nao-existe')
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
  })
})

describe('rotas protegidas (RF01)', () => {
  it('sem sessão, /app/... redireciona para o login com ?next', async () => {
    const router = renderAt('/app/documents?q=edp')
    expect(await screen.findByRole('heading', { name: /Bem-vindo de volta/ })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(router.state.location.search).toBe(`?next=${encodeURIComponent('/app/documents?q=edp')}`)
  })

  it('com sessão, /app redireciona para o painel e saúda o utilizador', async () => {
    await loginAsAna()
    const router = renderAt('/app')
    expect(await screen.findByRole('heading', { level: 1, name: /, Ana$/ })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/dashboard')
  })

  it.each([
    ['/app/documents', 'Documentos'],
    ['/app/documents/doc-1', 'Detalhe do documento'],
    ['/app/documents/doc-1/review', 'Rever e confirmar'],
    ['/app/upload', 'Carregar documento'],
  ])('%s mostra "%s"', async (path, title) => {
    await loginAsAna()
    renderAt(path)
    expect(await screen.findByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('marca o item ativo na navegação lateral', async () => {
    await loginAsAna()
    renderAt('/app/documents')
    await screen.findByRole('heading', { level: 1, name: 'Documentos' })
    const nav = screen.getAllByRole('navigation', { name: 'Principal' })[0]
    expect(within(nav).getByRole('link', { current: 'page' })).toHaveTextContent('Documentos')
  })
})

describe('login e logout', () => {
  it('valida os campos antes de enviar', async () => {
    renderAt('/login')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(screen.getByText('Indique o seu email.')).toBeInTheDocument()
    expect(screen.getByText('Indique a palavra-passe.')).toBeInTheDocument()
  })

  it('mostra erro com credenciais erradas', async () => {
    renderAt('/login')
    await userEvent.type(screen.getByLabelText('E-mail'), ANA.email)
    await userEvent.type(screen.getByLabelText('Palavra-passe'), 'errada')
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(await screen.findByRole('alert')).toHaveTextContent('Email ou palavra-passe incorretos.')
  })

  it('entra com a conta demo e volta à página pedida', async () => {
    const router = renderAt('/login?next=%2Fapp%2Fupload')
    await userEvent.click(screen.getByRole('button', { name: `Usar a conta ${ANA.name}` }))
    expect(screen.getByLabelText('E-mail')).toHaveValue(ANA.email)
    await userEvent.click(screen.getByRole('button', { name: 'Entrar' }))
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Carregar documento' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/upload')
  })

  it('termina sessão pelo menu do utilizador', async () => {
    await loginAsAna()
    const router = renderAt('/app/dashboard')
    await userEvent.click(await screen.findByRole('button', { expanded: false, name: /Ana Silva/ }))
    await userEvent.click(screen.getByRole('menuitem', { name: 'Terminar sessão' }))
    expect(await screen.findByRole('heading', { name: /Bem-vindo de volta/ })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/login')
    expect(api.auth.hasToken()).toBe(false)
  })

  it('a pesquisa da topbar abre o arquivo com ?q', async () => {
    await loginAsAna()
    const router = renderAt('/app/dashboard')
    const search = await screen.findByRole('searchbox', { name: 'Pesquisar documentos' })
    await userEvent.type(search, 'EDP{Enter}')
    expect(router.state.location.pathname).toBe('/app/documents')
    expect(router.state.location.search).toBe('?q=EDP')
    expect(await screen.findByText('Resultados para «EDP»')).toBeInTheDocument()
  })
})

describe('safeNext', () => {
  it('aceita só caminhos internos da área /app', () => {
    expect(safeNext('/app/documents?q=1')).toBe('/app/documents?q=1')
    expect(safeNext(null)).toBe('/app/dashboard')
    expect(safeNext('https://malicioso.example')).toBe('/app/dashboard')
    expect(safeNext('//malicioso.example')).toBe('/app/dashboard')
    expect(safeNext('/login')).toBe('/app/dashboard')
  })
})
