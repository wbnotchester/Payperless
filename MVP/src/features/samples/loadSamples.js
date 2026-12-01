import { SAMPLE_DOCUMENTS } from '@/services/api/mock/fixtures'

// Carrega os documentos de exemplo (fictícios, em public/samples) pelo MESMO fluxo que um
// utilizador: upload → extração → confirmação. Nada é escrito diretamente no armazenamento,
// por isso o painel continua a mostrar só dados processados e guardados (RQ01).
//
// Os exemplos marcados com `autoConfirm` são confirmados (como se já tivessem sido revistos);
// os outros ficam "Por rever" ou "Falhou", para mostrar a revisão e os erros.

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms))

async function waitUntilProcessed(api, doc, { interval, timeout }) {
  const started = Date.now()
  let current = doc
  while (current.status === 'processing') {
    if (Date.now() - started > timeout) throw new Error('A extração demorou demasiado.')
    await sleep(interval)
    current = await api.documents.get(current.id)
  }
  return current
}

/** Corre `worker` sobre `items` com no máximo `limit` em paralelo. */
async function pool(items, limit, worker) {
  const results = new Array(items.length)
  let next = 0
  async function lane() {
    while (next < items.length) {
      const index = next++
      results[index] = await worker(items[index], index)
    }
  }
  await Promise.all(Array.from({ length: Math.min(limit, items.length) }, lane))
  return results
}

/**
 * @param {import('@/services/api/contract').PayperlessApi} api
 * @param {object} [options]
 * @param {(done: number, total: number) => void} [options.onProgress]
 * @param {typeof fetch} [options.fetchImpl]
 * @param {string} [options.baseUrl] onde estão os ficheiros (por omissão BASE_URL + "samples/")
 * @param {number} [options.concurrency]
 * @param {number} [options.pollInterval]
 * @param {number} [options.timeout] por documento, em ms
 * @returns {Promise<{ total: number, confirmed: number, needsReview: number, failed: number }>}
 */
export async function loadSamples(
  api,
  {
    onProgress,
    fetchImpl = (...args) => fetch(...args),
    baseUrl = `${import.meta.env.BASE_URL}samples/`,
    concurrency = 10,
    pollInterval = 500,
    timeout = 30_000,
  } = {},
) {
  const total = SAMPLE_DOCUMENTS.length
  let done = 0
  onProgress?.(0, total)

  const statuses = await pool(SAMPLE_DOCUMENTS, concurrency, async (sample) => {
    const response = await fetchImpl(`${baseUrl}${encodeURIComponent(sample.name)}`)
    if (!response.ok) throw new Error(`Não foi possível obter ${sample.name}.`)
    const blob = await response.blob()
    const file = new File([blob], sample.name, { type: sample.mimeType })

    let doc = await api.documents.upload(file)
    doc = await waitUntilProcessed(api, doc, { interval: pollInterval, timeout })
    if (sample.autoConfirm && doc.status === 'needs_review') {
      doc = await api.documents.confirm(doc.id)
    }
    onProgress?.(++done, total)
    return doc.status
  })

  const count = (status) => statuses.filter((s) => s === status).length
  return {
    total,
    confirmed: count('confirmed'),
    needsReview: count('needs_review'),
    failed: count('failed'),
  }
}
