import { useCallback, useEffect, useState } from 'react'
import { api as defaultApi } from '@/services/api/client'
import { isApiError } from '@/services/api/contract'
import { AuthContext } from './AuthContext'

/**
 * Mantém a sessão do utilizador (RF01).
 * Ao arrancar, se houver token guardado, confirma-o com GET /auth/me.
 */
export function AuthProvider({ api = defaultApi, children }) {
  const [state, setState] = useState(() => ({
    status: api.auth.hasToken() ? 'loading' : 'anonymous',
    user: null,
  }))
  const [attempt, setAttempt] = useState(0)
  const needsCheck = state.status === 'loading'

  useEffect(() => {
    if (!needsCheck) return
    let cancelled = false
    api.auth
      .me()
      .then((user) => !cancelled && setState({ status: 'authenticated', user }))
      .catch((error) => {
        if (cancelled) return
        // 401: token inválido → sem sessão. Outro erro (rede): deixar tentar de novo.
        setState({ status: isApiError(error, 'unauthorized') ? 'anonymous' : 'error', user: null })
      })
    return () => {
      cancelled = true
    }
  }, [api, needsCheck, attempt])

  const login = useCallback(
    async (email, password) => {
      const { user } = await api.auth.login(email, password)
      setState({ status: 'authenticated', user })
      return user
    },
    [api],
  )

  const logout = useCallback(async () => {
    await api.auth.logout()
    setState({ status: 'anonymous', user: null })
  }, [api])

  const refresh = useCallback(() => {
    setState({ status: 'loading', user: null })
    setAttempt((n) => n + 1)
  }, [])

  return (
    <AuthContext.Provider value={{ ...state, login, logout, refresh }}>
      {children}
    </AuthContext.Provider>
  )
}
