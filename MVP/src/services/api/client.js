import { createHttpApi } from './http'
import { createMockApi } from './mock'
import { createMemoryFileStore } from './mock/storage'

// Escolhe a implementação da API: VITE_API_MODE=mock (por omissão) ou http.
// Os ecrãs importam só `api` e não sabem qual está ativa.

function parseLatency(value) {
  if (!value || value === '0' || value === 'off') return [0, 0]
  const [min, max = min] = value.split('-').map(Number)
  return Number.isFinite(min) && Number.isFinite(max) ? [min, max] : [0, 0]
}

function parseMs(value, fallback) {
  const ms = Number(value)
  return value !== undefined && value !== '' && Number.isFinite(ms) && ms >= 0 ? ms : fallback
}

const env = import.meta.env
const isTest = env.MODE === 'test'

export const API_MODE = env.VITE_API_MODE === 'http' ? 'http' : 'mock'

/** @type {import('./contract').PayperlessApi} */
export const api =
  API_MODE === 'http'
    ? createHttpApi({ baseUrl: env.VITE_API_URL || '/api' })
    : createMockApi({
        // jsdom (testes) não tem IndexedDB: os ficheiros ficam em memória
        ...(isTest && { files: createMemoryFileStore() }),
        latency: isTest ? [0, 0] : parseLatency(env.VITE_MOCK_LATENCY ?? '300-1200'),
        failRate: isTest ? 0 : Number(env.VITE_MOCK_FAIL_RATE) || 0,
        processingMs: isTest ? 0 : parseMs(env.VITE_MOCK_PROCESSING_MS, 2500),
      })
