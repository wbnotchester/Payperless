import { createContext, useContext } from 'react'

/**
 * @typedef {object} AuthState
 * @property {'loading' | 'authenticated' | 'anonymous' | 'error'} status
 * @property {import('@/services/api/contract').User | null} user
 * @property {(email: string, password: string) => Promise<import('@/services/api/contract').User>} login
 * @property {() => Promise<void>} logout
 * @property {() => void} refresh   volta a verificar a sessão (após erro de rede)
 */

/** @type {import('react').Context<AuthState | null>} */
export const AuthContext = createContext(null)

/** Estado da sessão. Só funciona dentro do AuthProvider. */
export function useAuth() {
  const context = useContext(AuthContext)
  if (!context) throw new Error('useAuth tem de ser usado dentro do AuthProvider')
  return context
}

/** Destino seguro depois do login: só caminhos internos da área /app (evita open redirect). */
export function safeNext(next) {
  if (typeof next !== 'string') return '/app/dashboard'
  if (!next.startsWith('/app') || next.startsWith('//') || next.includes('\\'))
    return '/app/dashboard'
  return next
}
