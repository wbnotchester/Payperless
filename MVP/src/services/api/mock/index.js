import { ApiError, CATEGORIES, DEFAULT_PAGE_SIZE, DOCUMENT_TYPES, MAX_PAGE_SIZE } from '../contract'
import { tokenStore as defaultTokenStore } from '../tokenStore'
import { isMonth, summarize } from '@/features/dashboard/selectors'
import { validateFile } from '@/lib/fileValidation'
import { simulateExtraction, valuesFromExtraction } from './extraction'
import { DEMO_ACCOUNTS } from './seed'
import { createIdbFileStore, createLocalStorageKv } from './storage'

const SESSIONS = 'sessions'
const DOCUMENTS = 'documents'

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

function randomId(prefix) {
  const uuid =
    globalThis.crypto?.randomUUID?.() ??
    `${Date.now().toString(36)}${Math.random().toString(36).slice(2)}`
  return `${prefix}_${uuid}`
}

// Pesquisa sem acentos nem maiúsculas: "Habitacao" encontra "Habitação"
const normalize = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

const publicUser = ({ id, name, email }) => ({ id, name, email })

const DATE_RE = /^\d{4}-\d{2}-\d{2}$/

function isValidDate(value) {
  if (!DATE_RE.test(value)) return false
  const [y, m, d] = value.split('-').map(Number)
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

/** Valida um DocumentPatch. Devolve { campo: mensagem } ou null. */
function validatePatch(patch) {
  const errors = {}
  if ('type' in patch && patch.type !== null && !(patch.type in DOCUMENT_TYPES))
    errors.type = 'Tipo desconhecido.'
  if ('category' in patch && patch.category !== null && !(patch.category in CATEGORIES))
    errors.category = 'Categoria desconhecida.'
  if ('date' in patch && patch.date !== null && !isValidDate(patch.date))
    errors.date = 'Data inválida (AAAA-MM-DD).'
  if (
    'amountCents' in patch &&
    patch.amountCents !== null &&
    !(Number.isInteger(patch.amountCents) && patch.amountCents >= 0)
  )
    errors.amountCents = 'O valor tem de ser um número inteiro de cêntimos, maior ou igual a zero.'
  if ('issuer' in patch && patch.issuer !== null && typeof patch.issuer !== 'string')
    errors.issuer = 'Entidade inválida.'
  return Object.keys(errors).length ? errors : null
}

const EDITABLE_FIELDS = ['type', 'issuer', 'date', 'amountCents', 'category']

/**
 * API simulada, com o mesmo contrato da API real (ver docs/api-contract.md).
 *
 * @param {object} [options]
 * @param {import('./storage').KvStore} [options.kv]
 * @param {import('./storage').FileStore} [options.files]
 * @param {{ get(): string|null, set(t: string): void, clear(): void }} [options.tokens]
 * @param {[number, number]} [options.latency] atraso aleatório em ms [mín, máx]
 * @param {number} [options.failRate] probabilidade (0–1) de falha de rede simulada
 * @param {number} [options.processingMs] quanto tempo um documento fica "A processar" (OCR simulado)
 * @param {() => Date} [options.now]
 * @returns {import('../contract').PayperlessApi}
 */
export function createMockApi({
  kv = createLocalStorageKv(),
  files = createIdbFileStore(),
  tokens = defaultTokenStore,
  latency = [0, 0],
  failRate = 0,
  processingMs = 0,
  now = () => new Date(),
} = {}) {
  async function network() {
    const [min, max] = latency
    if (max > 0) await sleep(min + Math.random() * (max - min))
    if (failRate > 0 && Math.random() < failRate) {
      throw new ApiError(503, 'network_error', 'Falha de rede simulada. Tente novamente.')
    }
  }

  const sessions = () => kv.get(SESSIONS) ?? {}
  const saveDocuments = (docs) => kv.set(DOCUMENTS, docs)

  /**
   * O OCR simulado termina `processingMs` depois do upload. Em vez de um temporizador, o estado
   * avança na leitura seguinte: é o que o cliente vê ao fazer polling de GET /documents/:id.
   */
  function settle(doc, nowMs) {
    if (doc.status !== 'processing' || !doc._simulation) return doc
    if (nowMs < Date.parse(doc._simulation.readyAt)) return doc
    const { failed, extraction } = doc._simulation
    const rest = { ...doc }
    delete rest._simulation
    return failed
      ? { ...rest, status: 'failed', updatedAt: doc._simulation.readyAt }
      : {
          ...rest,
          status: 'needs_review',
          extraction,
          ...valuesFromExtraction(extraction),
          updatedAt: doc._simulation.readyAt,
        }
  }

  function documents() {
    const stored = kv.get(DOCUMENTS) ?? []
    const nowMs = now().getTime()
    let changed = false
    const settled = stored.map((doc) => {
      const next = settle(doc, nowMs)
      if (next !== doc) changed = true
      return next
    })
    if (changed) saveDocuments(settled)
    return settled
  }

  /** O que sai da "API": cópia sem os campos internos da simulação. */
  function toPublic(doc) {
    const copy = structuredClone(doc)
    delete copy._simulation
    return copy
  }

  function currentUser() {
    const token = tokens.get()
    const userId = token ? sessions()[token] : undefined
    const user = DEMO_ACCOUNTS.find((account) => account.id === userId)
    if (!user) {
      if (token) tokens.clear()
      throw new ApiError(401, 'unauthorized', 'A sessão terminou. Inicie sessão novamente.')
    }
    return user
  }

  /** Documento da conta autenticada; de outra conta → 404 (RF03). */
  function ownDocument(id) {
    const user = currentUser()
    const doc = documents().find((d) => d.id === id && d.ownerId === user.id)
    if (!doc) throw new ApiError(404, 'not_found', 'Documento não encontrado.')
    return doc
  }

  function replaceDocument(updated) {
    saveDocuments(documents().map((d) => (d.id === updated.id ? updated : d)))
    return toPublic(updated)
  }

  return {
    auth: {
      async login(email, password) {
        await network()
        const account = DEMO_ACCOUNTS.find(
          (a) => a.email.toLowerCase() === String(email).trim().toLowerCase(),
        )
        if (!account || account.password !== password) {
          throw new ApiError(401, 'invalid_credentials', 'Email ou palavra-passe incorretos.')
        }
        const token = randomId('t')
        kv.set(SESSIONS, { ...sessions(), [token]: account.id })
        tokens.set(token)
        return { token, user: publicUser(account) }
      },

      async logout() {
        const token = tokens.get()
        tokens.clear()
        if (!token) return
        const remaining = { ...sessions() }
        delete remaining[token]
        kv.set(SESSIONS, remaining)
        await network().catch(() => {}) // terminar sessão nunca falha do lado do cliente
      },

      async me() {
        await network()
        return publicUser(currentUser())
      },

      hasToken: () => Boolean(tokens.get()),
    },

    documents: {
      async list(params = {}) {
        await network()
        const user = currentUser()
        const q = normalize(params.q)
        const issuer = normalize(params.issuer)
        const page = Math.max(1, Number(params.page) || 1)
        const pageSize = Math.min(
          MAX_PAGE_SIZE,
          Math.max(1, Number(params.pageSize) || DEFAULT_PAGE_SIZE),
        )

        const filtered = documents()
          .filter((d) => d.ownerId === user.id)
          .filter((d) => !params.type || d.type === params.type)
          .filter((d) => !params.category || d.category === params.category)
          .filter((d) => !params.status || d.status === params.status)
          .filter((d) => !issuer || normalize(d.issuer).includes(issuer))
          .filter((d) => !params.from || (d.date && d.date >= params.from))
          .filter((d) => !params.to || (d.date && d.date <= params.to))
          .filter((d) => {
            if (!q) return true
            const haystack = [d.issuer, DOCUMENT_TYPES[d.type], CATEGORIES[d.category], d.file.name]
            return haystack.some((value) => normalize(value).includes(q))
          })
          .sort((a, b) => b.createdAt.localeCompare(a.createdAt))

        const start = (page - 1) * pageSize
        return {
          items: filtered.slice(start, start + pageSize).map(toPublic),
          total: filtered.length,
          page,
          pageSize,
        }
      },

      async get(id) {
        await network()
        return toPublic(ownDocument(id))
      },

      async upload(file) {
        await network()
        const user = currentUser()
        // Validação do lado do "servidor" (RF06): o browser também valida, mas não chega
        const validation = await validateFile(file)
        if (!validation.ok) {
          throw new ApiError(validation.status, validation.code, validation.message)
        }

        const createdAt = now()
        const timestamp = createdAt.toISOString()
        const doc = {
          id: randomId('d'),
          ownerId: user.id,
          file: { name: file.name, mimeType: validation.mimeType, sizeBytes: file.size },
          status: 'processing',
          extraction: null,
          type: null,
          issuer: null,
          date: null,
          amountCents: null,
          currency: 'EUR',
          category: null,
          manuallyCorrected: false,
          createdAt: timestamp,
          updatedAt: timestamp,
          confirmedAt: null,
          _simulation: {
            readyAt: new Date(createdAt.getTime() + processingMs).toISOString(),
            ...simulateExtraction(file),
          },
        }
        await files.set(doc.id, file)
        const stored = settle(doc, createdAt.getTime())
        saveDocuments([...documents(), stored])
        return toPublic(stored)
      },

      async update(id, patch = {}) {
        await network()
        const doc = ownDocument(id)
        if (doc.status === 'processing') {
          throw new ApiError(409, 'conflict', 'O documento ainda está a ser processado.')
        }
        const changes = Object.fromEntries(
          Object.entries(patch).filter(([key]) => EDITABLE_FIELDS.includes(key)),
        )
        const errors = validatePatch(changes)
        if (errors) throw new ApiError(400, 'validation_error', 'Há campos inválidos.', errors)

        const changed = Object.entries(changes).some(([key, value]) => doc[key] !== value)
        return replaceDocument({
          ...doc,
          ...changes,
          manuallyCorrected: doc.manuallyCorrected || changed,
          updatedAt: now().toISOString(),
        })
      },

      async confirm(id) {
        await network()
        const doc = ownDocument(id)
        if (doc.status === 'processing' || doc.status === 'failed') {
          throw new ApiError(
            400,
            'validation_error',
            'Este documento ainda não pode ser confirmado.',
          )
        }
        const timestamp = now().toISOString()
        return replaceDocument({
          ...doc,
          status: 'confirmed',
          confirmedAt: doc.confirmedAt ?? timestamp,
          updatedAt: timestamp,
        })
      },

      async getFile(id) {
        await network()
        const doc = ownDocument(id)
        const blob = await files.get(doc.id)
        if (!blob) throw new ApiError(404, 'not_found', 'Ficheiro original não encontrado.')
        return blob
      },
    },

    dashboard: {
      async summary({ month } = {}) {
        await network()
        const user = currentUser()
        if (!isMonth(month)) {
          throw new ApiError(400, 'validation_error', 'Mês inválido (AAAA-MM).', {
            month: 'Use o formato AAAA-MM.',
          })
        }
        const own = documents().filter((d) => d.ownerId === user.id)
        const summary = summarize(own, month)
        return { ...summary, recent: summary.recent.map(toPublic) }
      },
    },
  }
}
