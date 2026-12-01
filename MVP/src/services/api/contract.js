// Contrato da API do Payperless.
//
// Este ficheiro é a fonte de verdade partilhada entre o frontend e o backend Node.js:
// a API simulada (mock/) e o cliente HTTP (http/) implementam exatamente esta interface.
// A versão legível está em docs/api-contract.md.

/**
 * @typedef {object} User
 * @property {string} id
 * @property {string} name
 * @property {string} email
 */

/**
 * @typedef {object} Session
 * @property {string} token   token opaco (Bearer), serve à web e à app React Native
 * @property {User} user
 */

/**
 * Campo extraído pelo OCR/IA. Se não for identificado, `value` é null.
 * @template T
 * @typedef {object} ExtractedField
 * @property {T | null} value
 * @property {'extracted' | 'not_identified'} status
 * @property {number} [confidence] 0–1, se o fornecedor a devolver
 */

/**
 * @typedef {object} ExtractionResult
 * @property {string | null} text                     texto integral (RF07)
 * @property {ExtractedField<DocumentType>} type      RF08
 * @property {ExtractedField<string>} issuer          entidade/emitente (RF09)
 * @property {ExtractedField<string>} date            AAAA-MM-DD (RF10)
 * @property {ExtractedField<number>} amountCents     valor em cêntimos (RF11)
 * @property {ExtractedField<Category>} category      RF12
 */

/**
 * @typedef {'processing' | 'needs_review' | 'confirmed' | 'failed'} DocumentStatus
 */

/**
 * @typedef {object} PaperDocument
 * @property {string} id
 * @property {string} ownerId                 conta que submeteu (RF02)
 * @property {{ name: string, mimeType: string, sizeBytes: number }} file
 * @property {DocumentStatus} status
 * @property {ExtractionResult | null} extraction   resultado bruto do OCR/IA
 * @property {DocumentType | null} type       valores confirmados/corrigidos pelo utilizador
 * @property {string | null} issuer
 * @property {string | null} date             AAAA-MM-DD
 * @property {number | null} amountCents      sempre cêntimos inteiros
 * @property {'EUR'} currency
 * @property {Category | null} category
 * @property {boolean} manuallyCorrected      true se o utilizador alterou algum campo (RF14)
 * @property {string} createdAt               ISO 8601
 * @property {string} updatedAt
 * @property {string | null} confirmedAt
 */

/**
 * @typedef {object} DocumentListParams
 * @property {string} [q]          pesquisa livre (entidade, tipo, categoria)
 * @property {DocumentType} [type]
 * @property {Category} [category]
 * @property {string} [issuer]
 * @property {string} [from]       AAAA-MM-DD (inclusive)
 * @property {string} [to]         AAAA-MM-DD (inclusive)
 * @property {DocumentStatus} [status]
 * @property {number} [page]       começa em 1
 * @property {number} [pageSize]   por omissão 10, máximo 50
 */

/**
 * @template T
 * @typedef {object} Page
 * @property {T[]} items
 * @property {number} total
 * @property {number} page
 * @property {number} pageSize
 */

/**
 * Campos que o utilizador pode corrigir antes/depois de confirmar (RF14).
 * @typedef {Partial<Pick<PaperDocument, 'type' | 'issuer' | 'date' | 'amountCents' | 'category'>>} DocumentPatch
 */

/**
 * Resumo do painel (GET /api/dashboard?month=AAAA-MM). Só conta documentos `confirmed`,
 * pelo mês da data do documento. Ver features/dashboard/selectors.js.
 * @typedef {object} DashboardSummary
 * @property {string} month                 "AAAA-MM"
 * @property {number} totalCents            despesas confirmadas do mês (RS01)
 * @property {number} documentCount         documentos que entram no total do mês
 * @property {string} previousMonth
 * @property {number} previousTotalCents
 * @property {{ category: Category | null, totalCents: number, count: number }[]} byCategory  maior primeiro
 * @property {{ month: string, totalCents: number, count: number }[]} monthly  6 meses até `month`
 * @property {{ confirmed: number, needs_review: number, processing: number, failed: number }} counts  todos os meses
 * @property {number} incomplete            confirmados sem data ou valor (não entram nos totais)
 * @property {PaperDocument[]} recent       5 últimos confirmados
 */

/**
 * Interface que as implementações mock e http cumprem.
 * @typedef {object} PayperlessApi
 * @property {{
 *   login(email: string, password: string): Promise<Session>,
 *   logout(): Promise<void>,
 *   me(): Promise<User>,
 *   hasToken(): boolean,
 * }} auth
 * @property {{
 *   list(params?: DocumentListParams): Promise<Page<PaperDocument>>,
 *   get(id: string): Promise<PaperDocument>,
 *   upload(file: File): Promise<PaperDocument>,
 *   update(id: string, patch: DocumentPatch): Promise<PaperDocument>,
 *   confirm(id: string): Promise<PaperDocument>,
 *   getFile(id: string): Promise<Blob>,
 * }} documents
 * @property {{
 *   summary(params: { month: string }): Promise<DashboardSummary>,
 * }} dashboard
 */

// ---------------------------------------------------------------------------
// Taxonomias (proposta — a fechar com Backend e OCR/IA, ver ANALISE_MVP_30 §9.4)
// ---------------------------------------------------------------------------

/** @typedef {'invoice' | 'receipt' | 'contract' | 'proof_of_payment' | 'other'} DocumentType */
export const DOCUMENT_TYPES = {
  invoice: 'Fatura',
  receipt: 'Recibo',
  contract: 'Contrato',
  proof_of_payment: 'Comprovativo',
  other: 'Outro',
}

/** @typedef {'housing' | 'utilities' | 'food' | 'transport' | 'health' | 'education' | 'software' | 'leisure' | 'other'} Category */
export const CATEGORIES = {
  housing: 'Habitação',
  utilities: 'Água, luz e telecomunicações',
  food: 'Alimentação',
  transport: 'Transportes',
  health: 'Saúde',
  education: 'Educação',
  software: 'Software e serviços',
  leisure: 'Lazer',
  other: 'Outros',
}

// ---------------------------------------------------------------------------
// Limites do carregamento (T2_3: "PDF ou imagem"; 10 MB)
// ---------------------------------------------------------------------------

export const MAX_FILE_BYTES = 10 * 1024 * 1024

export const ACCEPTED_MIME_TYPES = {
  'application/pdf': ['.pdf'],
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
}

export const DEFAULT_PAGE_SIZE = 10
export const MAX_PAGE_SIZE = 50

// ---------------------------------------------------------------------------
// Erros
// ---------------------------------------------------------------------------

/**
 * Erro devolvido por qualquer implementação da API.
 * O corpo JSON de erro do backend deve ter a forma { error: { code, message, details? } }.
 *
 * Códigos usados:
 *   400 validation_error · 401 invalid_credentials · 401 unauthorized · 404 not_found
 *   413 file_too_large · 415 unsupported_media_type · 503 network_error (inclui falhas simuladas)
 */
export class ApiError extends Error {
  /**
   * @param {number} status
   * @param {string} code
   * @param {string} message
   * @param {unknown} [details]
   */
  constructor(status, code, message, details) {
    super(message)
    this.name = 'ApiError'
    this.status = status
    this.code = code
    this.details = details
  }
}

export function isApiError(error, code) {
  return error instanceof ApiError && (code === undefined || error.code === code)
}
