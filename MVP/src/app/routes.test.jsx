import { describe, expect, it } from 'vitest'
import { render, screen } from '@testing-library/react'
import { createMemoryRouter, RouterProvider } from 'react-router'
import { routes } from './routes'

function renderAt(path) {
  const router = createMemoryRouter(routes, { initialEntries: [path] })
  render(<RouterProvider router={router} />)
  return router
}

describe('rotas', () => {
  it('mostra a landing em /', () => {
    renderAt('/')
    expect(screen.getByRole('heading', { level: 1, name: /Menos papel/ })).toBeInTheDocument()
  })

  it('mostra o login em /login', () => {
    renderAt('/login')
    expect(screen.getByRole('heading', { name: /Bem-vindo de volta/ })).toBeInTheDocument()
  })

  it('redireciona /app para o painel', async () => {
    const router = renderAt('/app')
    expect(await screen.findByRole('heading', { level: 1, name: 'Painel' })).toBeInTheDocument()
    expect(router.state.location.pathname).toBe('/app/dashboard')
  })

  it.each([
    ['/app/documents', 'Documentos'],
    ['/app/documents/doc-1', 'Detalhe do documento'],
    ['/app/documents/doc-1/review', 'Rever e confirmar'],
    ['/app/upload', 'Carregar documento'],
  ])('%s mostra "%s"', (path, title) => {
    renderAt(path)
    expect(screen.getByRole('heading', { level: 1, name: title })).toBeInTheDocument()
  })

  it('marca o item ativo na navegação lateral', () => {
    renderAt('/app/documents')
    const nav = screen.getAllByRole('navigation', { name: 'Principal' })[0]
    const link = nav.querySelector('a[aria-current="page"]')
    expect(link).toHaveTextContent('Documentos')
  })

  it('mostra 404 em rotas desconhecidas', () => {
    renderAt('/nao-existe')
    expect(screen.getByRole('heading', { name: 'Página não encontrada' })).toBeInTheDocument()
  })
})
