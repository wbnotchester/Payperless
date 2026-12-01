import { beforeEach, describe, expect, it } from 'vitest'
import { ApiError } from '../contract'
import { createMockApi } from '.'
import { DEMO_ACCOUNTS, DEMO_PASSWORD } from './seed'
import { createMemoryFileStore, createMemoryKv } from './storage'

const [ANA, BRUNO] = DEMO_ACCOUNTS

function createTokenStore() {
  let token = null
  return { get: () => token, set: (t) => (token = t), clear: () => (token = null) }
}

// PDF mínimo válido: começa por %PDF (a API valida a assinatura, RF06)
function pdf(name = 'documento.pdf', size = 1000) {
  const bytes = new Uint8Array(size)
  bytes.set([0x25, 0x50, 0x44, 0x46])
  return new File([bytes], name, { type: 'application/pdf' })
}

async function expectApiError(promise, status, code) {
  const error = await promise.catch((e) => e)
  expect(error).toBeInstanceOf(ApiError)
  expect(error.status).toBe(status)
  expect(error.code).toBe(code)
  return error
}

let api
let tokens

beforeEach(() => {
  tokens = createTokenStore()
  api = createMockApi({
    kv: createMemoryKv(),
    files: createMemoryFileStore(),
    tokens,
    now: () => new Date('2026-11-20T10:00:00Z'),
  })
})

describe('auth', () => {
  it('inicia sessão com uma conta demo e devolve o utilizador sem palavra-passe', async () => {
    const session = await api.auth.login(ANA.email, DEMO_PASSWORD)
    expect(session.user).toEqual({ id: ANA.id, name: ANA.name, email: ANA.email })
    expect(session.token).toBeTruthy()
    expect(api.auth.hasToken()).toBe(true)
    expect(await api.auth.me()).toEqual(session.user)
  })

  it('aceita o email com maiúsculas e espaços', async () => {
    const session = await api.auth.login(`  ${ANA.email.toUpperCase()} `, DEMO_PASSWORD)
    expect(session.user.id).toBe(ANA.id)
  })

  it('rejeita credenciais erradas com 401 invalid_credentials', async () => {
    await expectApiError(api.auth.login(ANA.email, 'errada'), 401, 'invalid_credentials')
    await expectApiError(api.auth.login('ninguem@x.pt', DEMO_PASSWORD), 401, 'invalid_credentials')
    expect(api.auth.hasToken()).toBe(false)
  })

  it('me() sem sessão devolve 401 unauthorized (RF01)', async () => {
    await expectApiError(api.auth.me(), 401, 'unauthorized')
  })

  it('logout invalida o token no "servidor"', async () => {
    await api.auth.login(ANA.email, DEMO_PASSWORD)
    const token = tokens.get()
    await api.auth.logout()
    expect(api.auth.hasToken()).toBe(false)
    tokens.set(token) // reutilizar o token antigo não funciona
    await expectApiError(api.auth.me(), 401, 'unauthorized')
  })
})

describe('documentos', () => {
  beforeEach(async () => {
    await api.auth.login(ANA.email, DEMO_PASSWORD)
  })

  it('upload cria documento associado à conta, por rever e com campos não identificados', async () => {
    const doc = await api.documents.upload(pdf())
    expect(doc.ownerId).toBe(ANA.id)
    expect(doc.status).toBe('needs_review')
    expect(doc.file).toEqual({
      name: 'documento.pdf',
      mimeType: 'application/pdf',
      sizeBytes: 1000,
    })
    expect(doc.extraction.issuer).toEqual({ value: null, status: 'not_identified' })
    expect(await api.documents.getFile(doc.id)).toBeInstanceOf(Blob)
  })

  it('rejeita formatos não suportados (415) e ficheiros acima de 10 MB (413)', async () => {
    const gif = new File(['GIF89a'], 'a.gif', { type: 'image/gif' })
    await expectApiError(api.documents.upload(gif), 415, 'unsupported_media_type')
    await expectApiError(
      api.documents.upload(pdf('big.pdf', 10 * 1024 * 1024 + 1)),
      413,
      'file_too_large',
    )
  })

  it('valida a assinatura do ficheiro no servidor (RF06)', async () => {
    const fake = new File(['MZ executável'], 'fatura.pdf', { type: 'application/pdf' })
    await expectApiError(api.documents.upload(fake), 415, 'unsupported_media_type')
    expect((await api.documents.list()).total).toBe(0)
  })

  it('corrige campos, marca manuallyCorrected e confirma', async () => {
    const doc = await api.documents.upload(pdf())
    const updated = await api.documents.update(doc.id, {
      type: 'invoice',
      issuer: 'EDP Comercial',
      date: '2026-11-03',
      amountCents: 5420,
      category: 'utilities',
      ownerId: 'u_bruno', // campos não editáveis são ignorados
    })
    expect(updated).toMatchObject({ issuer: 'EDP Comercial', amountCents: 5420, ownerId: ANA.id })
    expect(updated.manuallyCorrected).toBe(true)

    const confirmed = await api.documents.confirm(doc.id)
    expect(confirmed.status).toBe('confirmed')
    expect(confirmed.confirmedAt).toBe('2026-11-20T10:00:00.000Z')
  })

  it('valida os campos do PATCH (400 com detalhes)', async () => {
    const doc = await api.documents.upload(pdf())
    const error = await expectApiError(
      api.documents.update(doc.id, { amountCents: 12.5, date: '2026-02-30', type: 'xpto' }),
      400,
      'validation_error',
    )
    expect(Object.keys(error.details).sort()).toEqual(['amountCents', 'date', 'type'])
  })

  it('isola as contas: B não vê nem abre documentos de A (RF03)', async () => {
    const doc = await api.documents.upload(pdf())
    await api.auth.logout()
    await api.auth.login(BRUNO.email, DEMO_PASSWORD)

    const page = await api.documents.list()
    expect(page.total).toBe(0)
    await expectApiError(api.documents.get(doc.id), 404, 'not_found')
    await expectApiError(api.documents.getFile(doc.id), 404, 'not_found')
    await expectApiError(api.documents.update(doc.id, { issuer: 'x' }), 404, 'not_found')
    await expectApiError(api.documents.confirm(doc.id), 404, 'not_found')
  })

  it('filtra por tipo, entidade, datas, categoria e pesquisa livre (RF18)', async () => {
    const make = async (patch) => {
      const doc = await api.documents.upload(pdf())
      return api.documents.update(doc.id, patch)
    }
    await make({
      type: 'invoice',
      issuer: 'EDP Comercial',
      date: '2026-11-03',
      category: 'utilities',
    })
    await make({ type: 'receipt', issuer: 'Pingo Doce', date: '2026-10-15', category: 'food' })
    await make({
      type: 'contract',
      issuer: 'Senhorio Lda',
      date: '2026-01-01',
      category: 'housing',
    })

    const issuers = async (params) => (await api.documents.list(params)).items.map((d) => d.issuer)

    expect(await issuers({ type: 'receipt' })).toEqual(['Pingo Doce'])
    expect(await issuers({ issuer: 'edp' })).toEqual(['EDP Comercial'])
    expect(await issuers({ category: 'housing' })).toEqual(['Senhorio Lda'])
    expect((await issuers({ from: '2026-10-01', to: '2026-11-30' })).sort()).toEqual([
      'EDP Comercial',
      'Pingo Doce',
    ])
    expect(await issuers({ q: 'habitacao' })).toEqual(['Senhorio Lda']) // sem acento
  })

  it('pagina os resultados, mais recentes primeiro', async () => {
    let clock = 0
    api = createMockApi({
      kv: createMemoryKv(),
      files: createMemoryFileStore(),
      tokens,
      now: () => new Date(Date.UTC(2026, 10, 20, 10, 0, clock++)),
    })
    await api.auth.login(ANA.email, DEMO_PASSWORD)
    for (let i = 1; i <= 12; i++) await api.documents.upload(pdf(`doc-${i}.pdf`))

    const first = await api.documents.list({ pageSize: 5 })
    expect(first.total).toBe(12)
    expect(first.items.map((d) => d.file.name)).toEqual([
      'doc-12.pdf',
      'doc-11.pdf',
      'doc-10.pdf',
      'doc-9.pdf',
      'doc-8.pdf',
    ])
    const last = await api.documents.list({ pageSize: 5, page: 3 })
    expect(last.items.map((d) => d.file.name)).toEqual(['doc-2.pdf', 'doc-1.pdf'])
  })

  it('devolve cópias: alterar o resultado não altera o armazenamento', async () => {
    const doc = await api.documents.upload(pdf())
    doc.issuer = 'alterado'
    expect((await api.documents.get(doc.id)).issuer).toBeNull()
  })

  it('não expõe os campos internos da simulação', async () => {
    const doc = await api.documents.upload(pdf())
    expect(doc).not.toHaveProperty('_simulation')
    expect((await api.documents.list()).items[0]).not.toHaveProperty('_simulation')
  })
})

describe('extração simulada (RF07–RF12)', () => {
  let clock
  beforeEach(async () => {
    clock = Date.UTC(2026, 10, 20, 10, 0, 0)
    api = createMockApi({
      kv: createMemoryKv(),
      files: createMemoryFileStore(),
      tokens,
      processingMs: 2000,
      now: () => new Date(clock),
    })
    await api.auth.login(ANA.email, DEMO_PASSWORD)
  })

  it('fica "A processar" e passa a "Por rever" quando a extração termina', async () => {
    const doc = await api.documents.upload(pdf('fatura-luz-2026-11.pdf'))
    expect(doc.status).toBe('processing')
    expect(doc.extraction).toBeNull()
    await expectApiError(api.documents.update(doc.id, { issuer: 'x' }), 409, 'conflict')
    await expectApiError(api.documents.confirm(doc.id), 400, 'validation_error')

    clock += 2000
    const ready = await api.documents.get(doc.id)
    expect(ready.status).toBe('needs_review')
    expect(ready.extraction.issuer).toEqual({
      value: 'Luz Atlântica, S.A.',
      status: 'extracted',
      confidence: 0.95,
    })
    // os valores atuais vêm pré-preenchidos com a extração
    expect(ready).toMatchObject({
      type: 'invoice',
      issuer: 'Luz Atlântica, S.A.',
      date: '2026-11-05',
      amountCents: 6842,
      category: 'utilities',
      manuallyCorrected: false,
    })
    expect(ready.extraction.text).toContain('Total a pagar')
  })

  it('assinala os campos que não foram identificados', async () => {
    const doc = await api.documents.upload(pdf('fatura-ginasio-2026-12.pdf'))
    clock += 2000
    const ready = await api.documents.get(doc.id)
    expect(ready.extraction.category).toEqual({ value: null, status: 'not_identified' })
    expect(ready.category).toBeNull()
    expect(ready.amountCents).toBe(3500)
  })

  it('marca como "Falhou" um documento ilegível, que não pode ser confirmado', async () => {
    const jpeg = new File(
      [new Uint8Array([0xff, 0xd8, 0xff, 0xe0])],
      'digitalizacao-ilegivel.jpg',
      {
        type: 'image/jpeg',
      },
    )
    const doc = await api.documents.upload(jpeg)
    clock += 2000
    const listed = (await api.documents.list()).items[0]
    expect(listed.status).toBe('failed')
    await expectApiError(api.documents.confirm(doc.id), 400, 'validation_error')
  })

  it('noutros ficheiros adivinha pelo nome e deixa a entidade por identificar', async () => {
    const doc = await api.documents.upload(pdf('recibo-farmacia-2026-10-03-12,40.pdf'))
    clock += 2000
    const ready = await api.documents.get(doc.id)
    expect(ready).toMatchObject({
      type: 'receipt',
      issuer: null,
      date: '2026-10-03',
      amountCents: 1240,
      category: 'health',
    })
    expect(ready.extraction.issuer.status).toBe('not_identified')
  })
})

describe('painel (RF19)', () => {
  beforeEach(async () => {
    await api.auth.login(ANA.email, DEMO_PASSWORD)
  })

  it('resume só os documentos confirmados da conta autenticada', async () => {
    const luz = await api.documents.upload(pdf('fatura-luz-2026-11.pdf'))
    await api.documents.confirm(luz.id)
    await api.documents.upload(pdf('recibo-renda-2026-11.pdf')) // fica por rever

    const summary = await api.dashboard.summary({ month: '2026-11' })
    expect(summary.totalCents).toBe(6842)
    expect(summary.byCategory).toEqual([{ category: 'utilities', totalCents: 6842, count: 1 }])
    expect(summary.counts).toEqual({ confirmed: 1, needs_review: 1, processing: 0, failed: 0 })
    expect(summary.recent.map((d) => d.id)).toEqual([luz.id])
    expect(summary.recent[0]).not.toHaveProperty('_simulation')

    // outra conta não vê nada
    await api.auth.logout()
    await api.auth.login(BRUNO.email, DEMO_PASSWORD)
    const other = await api.dashboard.summary({ month: '2026-11' })
    expect(other.totalCents).toBe(0)
    expect(other.counts.confirmed).toBe(0)
  })

  it('valida o mês', async () => {
    await expectApiError(api.dashboard.summary({ month: '2026-13' }), 400, 'validation_error')
    await expectApiError(api.dashboard.summary({}), 400, 'validation_error')
  })
})

describe('rede simulada', () => {
  it('falha com 503 quando failRate = 1', async () => {
    const failing = createMockApi({
      kv: createMemoryKv(),
      files: createMemoryFileStore(),
      tokens: createTokenStore(),
      failRate: 1,
    })
    await expectApiError(failing.auth.login(ANA.email, DEMO_PASSWORD), 503, 'network_error')
  })
})
