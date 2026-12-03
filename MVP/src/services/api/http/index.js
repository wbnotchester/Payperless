import { ApiError } from '../contract'
import { tokenStore } from '../tokenStore'

/**
 * Cliente HTTP para a API REST Node.js (VITE_API_MODE=http).
 * Segue docs/api-contract.md. Ainda sem backend: fica pronto para ligar quando existir.
 *
 * @param {{ baseUrl?: string, fetchImpl?: typeof fetch }} [options]
 * @returns {import('../contract').PayperlessApi}
 */
export function createHttpApi({ baseUrl = '/api', fetchImpl = (...args) => fetch(...args) } = {}) {
  const cleanBase = baseUrl.replace(/\/+$/, '')

  async function request(method, path, { body, query, raw = false } = {}) {
    const url = new URL(`${cleanBase}${path}`, window.location.origin)
    if (query) {
      for (const [key, value] of Object.entries(query)) {
        if (value !== undefined && value !== null && value !== '') url.searchParams.set(key, value)
      }
    }

    const headers = {}
    const token = tokenStore.get()
    if (token) headers.Authorization = `Bearer ${token}`
    const isForm = body instanceof FormData
    if (body && !isForm) headers['Content-Type'] = 'application/json'

    let response
    try {
      response = await fetchImpl(url, {
        method,
        headers,
        body: body ? (isForm ? body : JSON.stringify(body)) : undefined,
      })
    } catch {
      throw new ApiError(503, 'network_error', 'Não foi possível contactar o servidor.')
    }

    if (!response.ok) {
      let payload = null
      try {
        payload = await response.json()
      } catch {
        // corpo sem JSON
      }
      const error = payload?.error ?? {}
      if (response.status === 401) tokenStore.clear()
      throw new ApiError(
        response.status,
        error.code ?? 'http_error',
        error.message ?? `Erro ${response.status}`,
        error.details,
      )
    }

    if (raw) return response.blob()
    if (response.status === 204) return undefined
    return response.json()
  }

  return {
    auth: {
      async login(email, password) {
        const session = await request('POST', '/auth/login', { body: { email, password } })
        tokenStore.set(session.token)
        return session
      },
      async logout() {
        try {
          await request('POST', '/auth/logout')
        } finally {
          tokenStore.clear()
        }
      },
      me: () => request('GET', '/auth/me'),
      hasToken: () => Boolean(tokenStore.get()),
    },
    documents: {
      list: (params = {}) => request('GET', '/documents', { query: params }),
      get: (id) => request('GET', `/documents/${encodeURIComponent(id)}`),
      upload(file) {
        const form = new FormData()
        form.append('file', file)
        return request('POST', '/documents', { body: form })
      },
      update: (id, patch) =>
        request('PATCH', `/documents/${encodeURIComponent(id)}`, { body: patch }),
      confirm: (id) => request('POST', `/documents/${encodeURIComponent(id)}/confirm`),
      getFile: (id) => request('GET', `/documents/${encodeURIComponent(id)}/file`, { raw: true }),
    },
    dashboard: {
      summary: ({ month }) => request('GET', '/dashboard', { query: { month } }),
    },
  }
}
