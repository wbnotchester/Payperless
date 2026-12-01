import { SAMPLE_DOCUMENTS } from './fixtures'

// Extração simulada (substitui o OCR/IA enquanto não houver o adaptador real, tarefa 6.2).
//
// - Ficheiros de exemplo (public/samples): devolve as anotações de fixtures.js.
// - Outros ficheiros: tenta adivinhar tipo, data, valor e categoria pelo NOME do ficheiro
//   (ex.: "fatura-luz-2026-11-05-54,20.pdf"). A entidade fica "não identificada".
//   É uma simulação: o conteúdo do ficheiro não é lido.
//
// Formato do resultado = ExtractionResult do contrato (cada campo { value, status, confidence? }).

const FIELDS = ['type', 'issuer', 'date', 'amountCents', 'category']

const normalize = (text) =>
  String(text ?? '')
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
    .toLowerCase()

function toField(value, confidence) {
  if (value === null || value === undefined) return { value: null, status: 'not_identified' }
  return confidence === undefined
    ? { value, status: 'extracted' }
    : { value, status: 'extracted', confidence }
}

const TYPE_KEYWORDS = [
  ['proof_of_payment', ['comprovativo', 'transferencia', 'pagamento']],
  ['receipt', ['recibo', 'talao', 'ticket']],
  ['contract', ['contrato', 'acordo']],
  ['invoice', ['fatura', 'factura', 'invoice', 'nota-de-debito']],
]

const CATEGORY_KEYWORDS = [
  ['housing', ['renda', 'condominio', 'arrendamento', 'casa']],
  ['utilities', ['luz', 'eletricidade', 'agua', 'gas', 'internet', 'telemovel', 'telefone']],
  ['food', ['supermercado', 'mercado', 'mercearia', 'restaurante', 'refeicao']],
  ['transport', ['passe', 'combustivel', 'gasolina', 'portagem', 'taxi', 'comboio', 'metro']],
  ['health', ['farmacia', 'consulta', 'hospital', 'clinica', 'dentista', 'saude']],
  ['education', ['propina', 'escola', 'curso', 'formacao', 'livros']],
  ['software', ['software', 'licenca', 'subscricao', 'cloud', 'dominio', 'alojamento']],
  ['leisure', ['ginasio', 'cinema', 'viagem', 'hotel', 'concerto', 'lazer']],
]

function findKeyword(tokens, table) {
  for (const [value, words] of table) {
    if (words.some((word) => tokens.includes(word))) return value
  }
  return null
}

function isRealDate(y, m, d) {
  const date = new Date(Date.UTC(y, m - 1, d))
  return date.getUTCFullYear() === y && date.getUTCMonth() === m - 1 && date.getUTCDate() === d
}

/** "fatura-2026-11-05.pdf" ou "fatura_20261105.pdf" → "2026-11-05". Sem dia → não identificada. */
function dateFromName(name) {
  const match = /(20\d{2})[-_.]?(0[1-9]|1[0-2])[-_.]?(0[1-9]|[12]\d|3[01])(?!\d)/.exec(name)
  if (!match) return null
  const [, y, m, d] = match
  return isRealDate(Number(y), Number(m), Number(d)) ? `${y}-${m}-${d}` : null
}

/** "…-54,20.pdf", "…-54.20eur.pdf", "…-1234,50€.pdf" → cêntimos. */
function amountFromName(name) {
  const match = /(?:^|[-_ ])(\d{1,6})[,.](\d{2})(?:\s?(?:eur|euros|€))?(?=[-_ .]|$)/i.exec(name)
  if (!match) return null
  return Number(match[1]) * 100 + Number(match[2])
}

/** Heurística pelo nome do ficheiro (para documentos que não são exemplos). */
export function extractFromName(fileName) {
  const base = fileName.replace(/\.[^.]+$/, '')
  const normalized = normalize(base)
  const tokens = normalized.split(/[^a-z0-9]+/).filter(Boolean)

  const type = findKeyword(tokens, TYPE_KEYWORDS)
  const category = findKeyword(tokens, CATEGORY_KEYWORDS)
  const date = dateFromName(normalized)
  const amountCents = amountFromName(base)

  return {
    text: null,
    type: toField(type, type ? 0.62 : undefined),
    issuer: toField(null),
    date: toField(date, date ? 0.7 : undefined),
    amountCents: toField(amountCents, amountCents !== null ? 0.66 : undefined),
    category: toField(category, category ? 0.58 : undefined),
  }
}

/** Anotações de um ficheiro de exemplo, convertidas para ExtractionResult. */
function extractFromSample(sample) {
  const result = { text: sample.lines.join('\n') }
  for (const key of FIELDS) {
    const annotated = sample.fields?.[key]
    result[key] = toField(annotated?.value ?? null, annotated?.confidence)
  }
  return result
}

/**
 * Corre a extração simulada de um ficheiro.
 * @param {{ name: string }} file
 * @returns {{ failed: true, extraction: null } | { failed: false, extraction: import('../contract').ExtractionResult }}
 */
export function simulateExtraction(file) {
  const sample = SAMPLE_DOCUMENTS.find((s) => s.name === file.name)
  if (sample?.fail) return { failed: true, extraction: null }
  return {
    failed: false,
    extraction: sample ? extractFromSample(sample) : extractFromName(file.name),
  }
}

/** Valores atuais pré-preenchidos com o que foi extraído (o utilizador corrige depois, RF13–RF14). */
export function valuesFromExtraction(extraction) {
  return Object.fromEntries(FIELDS.map((key) => [key, extraction?.[key]?.value ?? null]))
}
