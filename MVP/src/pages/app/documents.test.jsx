import { describe, expect, it } from 'vitest'
import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { api } from '@/services/api/client'
import {
  ANA,
  BRUNO,
  loginAs,
  makeFile,
  renderAt,
  uploadAndConfirm,
  uploadDoc,
} from '@/test/helpers'

// applyAccept: false para conseguir "escolher" ficheiros que o atributo accept esconderia
const user = () => userEvent.setup({ applyAccept: false })
const fileInput = (container) => container.querySelector('input[type="file"]')

describe('carregar documento (RF04, RF05, RF06)', () => {
  it('carrega um PDF e segue para a revisão com os campos pré-preenchidos (RF13)', async () => {
    await loginAs(ANA)
    const { container, router } = renderAt('/app/upload')
    await screen.findByRole('heading', { level: 1, name: 'Carregar documento' })

    await user().upload(fileInput(container), makeFile('fatura-luz-2026-11.pdf'))

    expect(
      await screen.findByRole('heading', { level: 1, name: 'Rever e confirmar' }),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toMatch(/^\/app\/documents\/d_.+\/review$/)
    expect(await screen.findByLabelText('Entidade / emitente')).toHaveValue('Luz Atlântica, S.A.')
    expect(screen.getByLabelText('Valor')).toHaveValue('68,42')
    expect(screen.getByLabelText('Data do documento')).toHaveValue('2026-11-05')
    expect(screen.getByLabelText('Tipo de documento')).toHaveValue('invoice')
    expect(screen.getByLabelText('Categoria')).toHaveValue('utilities')
  })

  it('rejeita formatos não suportados com uma mensagem compreensível', async () => {
    await loginAs(ANA)
    const { container } = renderAt('/app/upload')
    await screen.findByRole('heading', { level: 1, name: 'Carregar documento' })

    const gif = new File(['GIF89a'], 'imagem.gif', { type: 'image/gif' })
    await user().upload(fileInput(container), gif)

    expect(
      await screen.findByText('Formato não suportado. Use PDF, JPEG ou PNG.'),
    ).toBeInTheDocument()
    expect((await api.documents.list()).total).toBe(0)
  })

  it('rejeita um ficheiro cujo conteúdo não é o que a extensão diz', async () => {
    await loginAs(ANA)
    const { container } = renderAt('/app/upload')
    await screen.findByRole('heading', { level: 1, name: 'Carregar documento' })

    const fake = new File(['isto não é um pdf'], 'fatura.pdf', { type: 'application/pdf' })
    await user().upload(fileInput(container), fake)

    expect(await screen.findByText(/não corresponde a um PDF, JPEG ou PNG/)).toBeInTheDocument()
  })

  it('com vários ficheiros mostra cada um na lista, com link para rever', async () => {
    await loginAs(ANA)
    const { container } = renderAt('/app/upload')
    await screen.findByRole('heading', { level: 1, name: 'Carregar documento' })

    await user().upload(fileInput(container), [
      makeFile('recibo-renda-2026-11.pdf'),
      makeFile('talao-supermercado-2026-11.png', 'image/png'),
    ])

    const list = await screen.findByRole('region', { name: 'Ficheiros carregados' })
    expect(await within(list).findAllByRole('link', { name: 'Rever' })).toHaveLength(2)
    expect((await api.documents.list()).total).toBe(2)
  })
})

describe('rever, corrigir e confirmar (RF13, RF14)', () => {
  it('assinala campos não identificados', async () => {
    await loginAs(ANA)
    const doc = await uploadDoc('fatura-ginasio-2026-12.pdf')
    renderAt(`/app/documents/${doc.id}/review`)

    const category = await screen.findByLabelText('Categoria')
    expect(category).toHaveValue('')
    expect(screen.getAllByText('Não identificado')).toHaveLength(1)
  })

  it('corrige, confirma e mostra as correções no detalhe', async () => {
    await loginAs(ANA)
    const doc = await uploadDoc('fatura-ginasio-2026-12.pdf')
    const { router } = renderAt(`/app/documents/${doc.id}/review`)
    const u = user()

    await u.selectOptions(await screen.findByLabelText('Categoria'), 'leisure')
    const amount = screen.getByLabelText('Valor')
    await u.clear(amount)
    await u.type(amount, '32,50')
    expect(screen.getByText('Extraído: 35,00 €')).toBeInTheDocument()
    await u.click(screen.getByRole('button', { name: 'Confirmar documento' }))

    expect(
      await screen.findByText('Documento confirmado. Já conta para o painel e para a pesquisa.'),
    ).toBeInTheDocument()
    expect(router.state.location.pathname).toBe(`/app/documents/${doc.id}`)
    expect(
      await screen.findByRole('heading', { level: 1, name: 'Ginásio Forma Viva' }),
    ).toBeVisible()
    expect(screen.getByText('Corrigido manualmente')).toBeInTheDocument()
    expect(screen.getByText('32,50 €', { normalizer: (t) => t.replace(/\s/g, ' ') }))

    // as correções ficam guardadas (consulta posterior)
    const saved = await api.documents.get(doc.id)
    expect(saved).toMatchObject({
      status: 'confirmed',
      category: 'leisure',
      amountCents: 3250,
      manuallyCorrected: true,
    })
  })

  it('valida o valor antes de enviar', async () => {
    await loginAs(ANA)
    const doc = await uploadDoc('fatura-luz-2026-11.pdf')
    renderAt(`/app/documents/${doc.id}/review`)
    const u = user()

    const amount = await screen.findByLabelText('Valor')
    await u.clear(amount)
    await u.type(amount, 'abc')
    await u.click(screen.getByRole('button', { name: 'Confirmar documento' }))

    expect(
      await screen.findByText('Indique um valor em euros, por exemplo 54,20.'),
    ).toBeInTheDocument()
    expect((await api.documents.get(doc.id)).status).toBe('needs_review')
  })

  it('guardar rascunho mantém o documento por confirmar', async () => {
    await loginAs(ANA)
    const doc = await uploadDoc('fatura-luz-2026-11.pdf')
    renderAt(`/app/documents/${doc.id}/review`)
    const u = user()

    const issuer = await screen.findByLabelText('Entidade / emitente')
    await u.clear(issuer)
    await u.type(issuer, 'Luz Atlântica')
    await u.click(screen.getByRole('button', { name: 'Guardar rascunho' }))

    expect(await screen.findByText(/Rascunho guardado/)).toBeInTheDocument()
    expect(await api.documents.get(doc.id)).toMatchObject({
      status: 'needs_review',
      issuer: 'Luz Atlântica',
      manuallyCorrected: true,
    })
  })

  it('um documento ilegível mostra que a extração falhou', async () => {
    await loginAs(ANA)
    const doc = await uploadDoc('digitalizacao-ilegivel.jpg', 'image/jpeg')
    renderAt(`/app/documents/${doc.id}/review`)
    expect(
      await screen.findByRole('heading', { name: 'Não foi possível ler este documento' }),
    ).toBeInTheDocument()
  })
})

describe('arquivo e pesquisa (RF17, RF18)', () => {
  async function seed() {
    await loginAs(ANA)
    await uploadAndConfirm('fatura-luz-2026-11.pdf')
    await uploadAndConfirm('recibo-renda-2026-10.pdf')
    await uploadAndConfirm('fatura-software-2026-09.pdf')
  }

  const rows = () => within(screen.getByRole('table')).getAllByRole('row').slice(1)
  const titles = () => rows().map((row) => within(row).getByRole('link').textContent)

  it('lista os documentos da conta com contagens por tipo', async () => {
    await seed()
    renderAt('/app/documents')
    expect(await screen.findByRole('tab', { name: 'Todos (3)' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Faturas (2)' })).toBeInTheDocument()
    expect(screen.getByRole('tab', { name: 'Recibos (1)' })).toBeInTheDocument()
    expect(titles()).toHaveLength(3)
  })

  it('filtra por tipo (tabs)', async () => {
    await seed()
    const { router } = renderAt('/app/documents')
    await userEvent.click(await screen.findByRole('tab', { name: /Recibos/ }))
    expect(router.state.location.search).toBe('?type=receipt')
    await screen.findByRole('tab', { name: /Recibos/, selected: true })
    expect(
      await screen.findByRole('link', { name: 'Imobiliária Sol Nascente, Lda.' }),
    ).toBeVisible()
    expect(titles()).toEqual(['Imobiliária Sol Nascente, Lda.'])
  })

  it('filtra por entidade', async () => {
    await seed()
    const { router } = renderAt('/app/documents')
    const u = user()
    await u.type(await screen.findByLabelText('Entidade'), 'nuvem{Enter}')
    expect(router.state.location.search).toBe('?issuer=nuvem')
    expect(await screen.findByRole('tab', { name: 'Todos (1)' })).toBeInTheDocument()
    expect(titles()).toEqual(['Nuvem Clara Software, Lda.'])
  })

  it('filtra por intervalo de datas', async () => {
    await seed()
    renderAt('/app/documents?from=2026-10-01&to=2026-10-31')
    expect(await screen.findByRole('tab', { name: 'Todos (1)' })).toBeInTheDocument()
    expect(titles()).toEqual(['Imobiliária Sol Nascente, Lda.'])
  })

  it('filtra por categoria', async () => {
    await seed()
    const { router } = renderAt('/app/documents')
    await user().selectOptions(await screen.findByLabelText('Categoria'), 'software')
    expect(router.state.location.search).toBe('?category=software')
    expect(await screen.findByRole('tab', { name: 'Todos (1)' })).toBeInTheDocument()
    expect(titles()).toEqual(['Nuvem Clara Software, Lda.'])
  })

  it('no telemóvel, "Filtros" mostra e esconde os filtros avançados e conta os ativos', async () => {
    await seed()
    renderAt('/app/documents')
    const toggle = await screen.findByRole('button', { name: 'Filtros' })
    expect(toggle).toHaveAttribute('aria-expanded', 'false')
    const panel = document.getElementById(toggle.getAttribute('aria-controls'))
    expect(panel).toContainElement(screen.getByLabelText('Categoria'))
    expect(panel).not.toContainElement(screen.getByLabelText('Pesquisar'))
    await userEvent.click(toggle)
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
    await user().selectOptions(screen.getByLabelText('Categoria'), 'software')
    expect(await screen.findByRole('button', { name: 'Filtros (1)' })).toBeInTheDocument()
  })

  it('uma ligação com filtros avançados abre-os logo', async () => {
    await seed()
    renderAt('/app/documents?category=software&status=confirmed')
    const toggle = await screen.findByRole('button', { name: 'Filtros (2)' })
    expect(toggle).toHaveAttribute('aria-expanded', 'true')
  })

  it('sem resultados mostra um estado vazio e permite limpar os filtros', async () => {
    await seed()
    const { router } = renderAt('/app/documents?q=inexistente')
    expect(await screen.findByText('Nenhum documento corresponde aos filtros')).toBeInTheDocument()
    await userEvent.click(screen.getAllByRole('button', { name: /Limpar filtros/ })[0])
    expect(router.state.location.search).toBe('')
    expect(await screen.findByRole('tab', { name: 'Todos (3)' })).toBeInTheDocument()
  })

  it('uma conta sem documentos vê o convite para carregar', async () => {
    await loginAs(BRUNO)
    renderAt('/app/documents')
    expect(await screen.findByText('Ainda não tem documentos')).toBeInTheDocument()
  })
})

describe('isolamento entre contas na interface (RF03)', () => {
  it('a conta B não vê nem abre documentos da conta A', async () => {
    await loginAs(ANA)
    const doc = await uploadAndConfirm('fatura-luz-2026-11.pdf')
    await api.auth.logout()
    await loginAs(BRUNO)

    renderAt(`/app/documents/${doc.id}`)
    expect(await screen.findByText('Documento não encontrado')).toBeInTheDocument()
    expect(screen.queryByText('Luz Atlântica, S.A.')).not.toBeInTheDocument()
  })
})
