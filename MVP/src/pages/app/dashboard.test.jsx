import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { loadSamples } from '@/features/samples/loadSamples'
import { api } from '@/services/api/client'
import { SAMPLE_DOCUMENTS } from '@/services/api/mock/fixtures'
import {
  ANA,
  BRUNO,
  loginAs,
  makeFile,
  renderAt,
  uploadAndConfirm,
  uploadDoc,
} from '@/test/helpers'

// Só o relógio (Date) é falso: o "mês atual" do painel fica dezembro de 2026
beforeEach(() => {
  vi.useFakeTimers({ toFake: ['Date'] })
  vi.setSystemTime(new Date(2026, 11, 15, 10, 0))
})
afterEach(() => {
  vi.useRealTimers()
})

const money = (text) => text.replace(/\s/g, ' ')
const kpi = (label) => screen.getByText(label).closest('div.rounded-xl')

describe('painel (RF19, RS01)', () => {
  it('sem documentos convida a carregar ou a usar exemplos', async () => {
    await loginAs(BRUNO)
    renderAt('/app/dashboard')
    expect(await screen.findByText('O painel enche-se com os seus documentos')).toBeVisible()
    expect(screen.getByRole('button', { name: /Carregar documentos de exemplo/ })).toBeVisible()
  })

  it('mostra o total do mês, a variação e as categorias, só com confirmados', async () => {
    await loginAs(ANA)
    await uploadAndConfirm('fatura-luz-2026-11.pdf') // 68,42 €
    await uploadAndConfirm('fatura-internet-2026-11.pdf') // 39,99 €
    await uploadAndConfirm('fatura-luz-2026-10.pdf') // 58,74 € (outubro)
    await uploadDoc('recibo-renda-2026-11.pdf') // por rever: não conta

    renderAt('/app/dashboard?month=2026-11')
    expect(await screen.findByRole('heading', { name: 'Novembro de 2026' })).toBeVisible()

    expect(money(kpi('Gastos do mês').textContent)).toContain('108,41 €')
    expect(kpi('Gastos do mês')).toHaveTextContent('2 documentos')
    // (108,41 − 58,74) / 58,74 = +85 %
    expect(kpi('Evolução mensal')).toHaveTextContent('+85%')
    expect(kpi('Documentos confirmados')).toHaveTextContent('3')
    expect(kpi('Por rever')).toHaveTextContent('1')

    const category = screen.getByRole('link', { name: /^Água, luz e telecomunicações: / })
    expect(money(category.textContent)).toContain('108,41 €')
    expect(category).toHaveAttribute(
      'href',
      '/app/documents?category=utilities&status=confirmed&from=2026-11-01&to=2026-11-30',
    )
  })

  it('confirmar um documento atualiza os totais', async () => {
    await loginAs(ANA)
    await uploadAndConfirm('fatura-luz-2026-11.pdf')
    const renda = await uploadDoc('recibo-renda-2026-11.pdf')

    const first = renderAt('/app/dashboard?month=2026-11')
    await screen.findByRole('heading', { name: 'Novembro de 2026' })
    expect(money(kpi('Gastos do mês').textContent)).toContain('68,42 €')
    first.unmount()

    await api.documents.confirm(renda.id)
    renderAt('/app/dashboard?month=2026-11')
    await screen.findByRole('heading', { name: 'Novembro de 2026' })
    expect(money(kpi('Gastos do mês').textContent)).toContain('718,42 €')
  })

  it('o filtro do mês muda o resumo e fica na query string', async () => {
    await loginAs(ANA)
    await uploadAndConfirm('fatura-luz-2026-12.pdf')
    const { router } = renderAt('/app/dashboard')

    expect(await screen.findByRole('heading', { name: 'Dezembro de 2026' })).toBeVisible()
    expect(screen.getByRole('button', { name: 'Mês seguinte' })).toBeDisabled()

    await userEvent.click(screen.getByRole('button', { name: 'Mês anterior' }))
    expect(router.state.location.search).toBe('?month=2026-11')
    expect(await screen.findByRole('heading', { name: 'Novembro de 2026' })).toBeVisible()
    expect(await screen.findByText('Sem despesas confirmadas neste mês.')).toBeVisible()
  })

  it('o gráfico dos 6 meses tem vista em tabela', async () => {
    await loginAs(ANA)
    await uploadAndConfirm('fatura-luz-2026-12.pdf')
    await uploadAndConfirm('fatura-luz-2026-11.pdf')
    renderAt('/app/dashboard')
    await screen.findByRole('heading', { name: 'Dezembro de 2026' })

    // cada coluna é um botão com o mês e o valor
    expect(screen.getByRole('button', { name: /^novembro de 2026: 68,42/ })).toBeInTheDocument()

    await userEvent.click(screen.getByRole('radio', { name: 'Tabela' }))
    const table = screen.getByRole('table')
    const rows = within(table).getAllByRole('row').slice(1)
    expect(rows).toHaveLength(6)
    expect(money(rows[5].textContent)).toContain('71,05 €')
  })

  it('não mostra dados de outra conta (RF03)', async () => {
    await loginAs(ANA)
    await uploadAndConfirm('fatura-luz-2026-12.pdf')
    await api.auth.logout()
    await loginAs(BRUNO)
    renderAt('/app/dashboard')
    expect(await screen.findByText('O painel enche-se com os seus documentos')).toBeVisible()
  })
})

describe('documentos de exemplo', () => {
  // fetch falso: devolve um ficheiro com a assinatura certa para cada exemplo
  const fakeFetch = async (url) => {
    const name = decodeURIComponent(url.split('/').pop())
    const sample = SAMPLE_DOCUMENTS.find((s) => s.name === name)
    if (!sample) return { ok: false }
    return { ok: true, blob: async () => makeFile(sample.name, sample.mimeType) }
  }

  it('passam pelo fluxo normal: confirmados, por rever e com falha', async () => {
    await loginAs(ANA)
    const progress = []
    const result = await loadSamples(api, {
      fetchImpl: fakeFetch,
      pollInterval: 0,
      onProgress: (done, total) => progress.push([done, total]),
    })

    const expectedConfirmed = SAMPLE_DOCUMENTS.filter((s) => s.autoConfirm).length
    expect(result).toEqual({
      total: SAMPLE_DOCUMENTS.length,
      skipped: 0,
      confirmed: expectedConfirmed,
      needsReview: 2,
      failed: 1,
    })
    expect(progress.at(-1)).toEqual([SAMPLE_DOCUMENTS.length, SAMPLE_DOCUMENTS.length])

    const december = await api.dashboard.summary({ month: '2026-12' })
    expect(december.totalCents).toBe(7105 + 65000) // luz + renda; o ginásio fica por rever
    expect(december.counts).toMatchObject({ needs_review: 2, failed: 1 })
  })

  it('carregar outra vez não duplica os exemplos nem os totais', async () => {
    await loginAs(ANA)
    await loadSamples(api, { fetchImpl: fakeFetch, pollInterval: 0 })
    const again = await loadSamples(api, { fetchImpl: fakeFetch, pollInterval: 0 })

    expect(again).toMatchObject({ skipped: SAMPLE_DOCUMENTS.length, confirmed: 0 })
    expect((await api.documents.list({ pageSize: 50 })).total).toBe(SAMPLE_DOCUMENTS.length)
    expect((await api.dashboard.summary({ month: '2026-12' })).totalCents).toBe(7105 + 65000)
  })

  it('depois de uma falha, repetir carrega só os que faltam', async () => {
    await loginAs(ANA)
    const missing = SAMPLE_DOCUMENTS[3].name
    const flakyFetch = (url) =>
      decodeURIComponent(url.split('/').pop()) === missing ? { ok: false } : fakeFetch(url)

    await expect(loadSamples(api, { fetchImpl: flakyFetch, pollInterval: 0 })).rejects.toThrow(
      /Os exemplos já carregados ficam/,
    )
    // Todos os outros terminaram antes de a falha ser devolvida
    expect((await api.documents.list({ pageSize: 50 })).total).toBe(SAMPLE_DOCUMENTS.length - 1)

    const retry = await loadSamples(api, { fetchImpl: fakeFetch, pollInterval: 0 })
    expect(retry.skipped).toBe(SAMPLE_DOCUMENTS.length - 1)
    expect((await api.documents.list({ pageSize: 50 })).total).toBe(SAMPLE_DOCUMENTS.length)
  })

  it('falha com uma mensagem clara se um ficheiro não existir', async () => {
    await loginAs(ANA)
    await expect(
      loadSamples(api, { fetchImpl: async () => ({ ok: false }), pollInterval: 0 }),
    ).rejects.toThrow(/Não foi possível obter/)
  })
})
