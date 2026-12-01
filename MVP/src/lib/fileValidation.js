import { ACCEPTED_MIME_TYPES, MAX_FILE_BYTES } from '@/services/api/contract'

// Validação de ficheiros antes do OCR/IA (RF05, RF06).
// Corre no browser, antes de enviar, e também na API simulada (no servidor real é obrigatória:
// a do browser serve só para dar a mensagem mais cedo).
// Três verificações: extensão, tipo MIME e assinatura (primeiros bytes do conteúdo).

/** Assinaturas ("magic numbers") dos formatos aceites. */
const SIGNATURES = {
  'application/pdf': [0x25, 0x50, 0x44, 0x46], // %PDF
  'image/jpeg': [0xff, 0xd8, 0xff],
  'image/png': [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a],
}

export const ACCEPT_ATTRIBUTE = Object.entries(ACCEPTED_MIME_TYPES)
  .flatMap(([mime, extensions]) => [mime, ...extensions])
  .join(',')

export const FILE_ERRORS = {
  empty: { status: 400, code: 'validation_error', message: 'O ficheiro está vazio.' },
  too_large: {
    status: 413,
    code: 'file_too_large',
    message: 'O ficheiro excede o limite de 10 MB.',
  },
  unsupported: {
    status: 415,
    code: 'unsupported_media_type',
    message: 'Formato não suportado. Use PDF, JPEG ou PNG.',
  },
  mismatch: {
    status: 415,
    code: 'unsupported_media_type',
    message: 'O conteúdo do ficheiro não corresponde a um PDF, JPEG ou PNG válido.',
  },
}

function extensionOf(name = '') {
  const dot = name.lastIndexOf('.')
  return dot >= 0 ? name.slice(dot).toLowerCase() : ''
}

/** Tipo MIME a partir da extensão (alguns sistemas não preenchem `file.type`). */
export function mimeFromName(name) {
  const extension = extensionOf(name)
  return Object.keys(ACCEPTED_MIME_TYPES).find((mime) =>
    ACCEPTED_MIME_TYPES[mime].includes(extension),
  )
}

async function readHeader(file, length) {
  // FileReader funciona em todos os browsers e no jsdom dos testes
  const blob = file.slice(0, length)
  if (typeof blob.arrayBuffer === 'function') return new Uint8Array(await blob.arrayBuffer())
  return new Promise((resolve, reject) => {
    const reader = new FileReader()
    reader.onload = () => resolve(new Uint8Array(reader.result))
    reader.onerror = () => reject(reader.error)
    reader.readAsArrayBuffer(blob)
  })
}

/**
 * Valida um ficheiro. Devolve `{ ok: true, mimeType }` ou `{ ok: false, reason, status, code, message }`.
 *
 * @param {File} file
 * @returns {Promise<{ ok: true, mimeType: string } | { ok: false, reason: keyof FILE_ERRORS, status: number, code: string, message: string }>}
 */
export async function validateFile(file) {
  const fail = (reason) => ({ ok: false, reason, ...FILE_ERRORS[reason] })

  if (!file) return fail('unsupported')

  const mimeByName = mimeFromName(file.name)
  // Extensão tem de ser aceite; o MIME declarado (se existir) tem de bater com a extensão
  if (!mimeByName) return fail('unsupported')
  if (file.type && file.type !== mimeByName) return fail('unsupported')

  if (file.size === 0) return fail('empty')
  if (file.size > MAX_FILE_BYTES) return fail('too_large')

  const signature = SIGNATURES[mimeByName]
  const header = await readHeader(file, signature.length)
  const matches = signature.every((byte, index) => header[index] === byte)
  if (!matches) return fail('mismatch')

  return { ok: true, mimeType: mimeByName }
}

/** "182340" -> "178 KB" */
export function formatFileSize(bytes) {
  if (bytes == null) return '—'
  if (bytes < 1024) return `${bytes} B`
  const units = ['KB', 'MB', 'GB']
  let value = bytes / 1024
  let unit = 0
  while (value >= 1024 && unit < units.length - 1) {
    value /= 1024
    unit++
  }
  const digits = value < 10 && unit > 0 ? 1 : 0
  return `${value.toLocaleString('pt-PT', { maximumFractionDigits: digits })} ${units[unit]}`
}
