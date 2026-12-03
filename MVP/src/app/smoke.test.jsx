import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { ANA, BRUNO, makeFile, renderAt } from '@/test/helpers'
import { DEMO_PASSWORD } from '@/services/api/mock/seed'

// Percurso completo do guião de demonstração (RT02), só pela interface:
// login → carregar → rever e corrigir → confirmar → arquivo → painel → terminar sessão,
// e a segunda conta não vê nada (RF03).

beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 15, 10, 0))
})
afterEach(() => {
  vi.useRealTimers()
})

const money = (text) => text.replace(/\s/g, ' ')

async function login(user, account) {
  await user.type(await screen.findByLabelText('E-mail'), account.email)
  await user.type(screen.getByLabelText('Palavra-passe'), DEMO_PASSWORD)
  await user.click(screen.getByRole('button', { name: 'Entrar' }))
}

describe('percurso completo (smoke)', () => {
  it('do carregamento até ao painel, com isolamento entre contas', async () => {
    const user = userEvent.setup({ applyAccept: false })
    const { container, router } = renderAt('/app/upload')

    // 1. Sem sessão, vai para o login e volta à página pedida
    await login(user, ANA)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Carregar documento' }),
    ).toBeVisible()

    // 2. Carregar uma fatura
    await user.upload(
      container.querySelector('input[type="file"]'),
      makeFile('fatura-ginasio-2026-12.pdf'),
    )

    // 3. Rever: a categoria não foi identificada; corrigir e confirmar
    const category = await screen.findByLabelText('Categoria')
    expect(category).toHaveValue('')
    await user.selectOptions(category, 'leisure')
    await user.click(screen.getByRole('button', { name: 'Confirmar documento' }))
    expect(await screen.findByText(/Documento confirmado/)).toBeVisible()
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ginásio Forma Viva' }),
    ).toBeVisible()

    // 4. Arquivo: o documento aparece, confirmado
    await user.click(screen.getAllByRole('link', { name: 'Documentos' })[0])
    const table = await screen.findByRole('table')
    expect(within(table).getByRole('link', { name: 'Ginásio Forma Viva' })).toBeVisible()
    expect(within(table).getByText('Confirmado')).toBeVisible()

    // 5. Painel: o total de dezembro vem do documento confirmado
    await user.click(screen.getAllByRole('link', { name: 'Painel' })[0])
    expect(await screen.findByRole('heading', { name: 'Dezembro de 2026' })).toBeVisible()
    const spent = screen.getByText('Gastos do mês').closest('div.rounded-xl')
    expect(money(spent.textContent)).toContain('35,00 €')
    expect(screen.getByRole('link', { name: /^Lazer: / })).toBeVisible()

    // 6. Terminar sessão e entrar com a outra conta: não vê nada da primeira
    await user.click(screen.getByRole('button', { name: /Ana Silva/ }))
    await user.click(screen.getByRole('menuitem', { name: 'Terminar sessão' }))
    await login(user, BRUNO)
    expect(await screen.findByText('O painel enche-se com os seus documentos')).toBeVisible()
    expect(router.state.location.pathname).toBe('/app/dashboard')
  })
})
