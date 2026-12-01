import { useCallback, useEffect, useRef, useState } from 'react'

/** "documento:1#3" -> "documento:1" (tira a versão acrescentada por `reload()`). */
const baseKey = (requestKey) =>
  requestKey === null ? null : requestKey.slice(0, requestKey.lastIndexOf('#'))

/**
 * Carrega dados da API e volta a carregar quando `key` muda.
 *
 * - `data` mantém o último valor enquanto chega o seguinte (evita "piscar" ao filtrar ou no polling);
 *   `loading` diz se o valor mostrado corresponde ao pedido atual.
 * - Se o pedido falhar, `data` só se mantém quando é da mesma `key` (ex.: um `reload()` do polling);
 *   dados de outra `key` (outro mês, outros filtros) deixam de ser mostrados como se fossem atuais.
 * - `reload()` repete o pedido; `setData()` substitui o valor (ex.: depois de um PATCH).
 *
 * @template T
 * @param {string} key identifica o pedido (ex.: `documento:${id}`); `null` não carrega nada
 * @param {() => Promise<T>} load
 * @returns {{ data: T | undefined, error: any, loading: boolean, reload: () => void, setData: (data: T) => void }}
 */
export function useResource(key, load) {
  const [version, setVersion] = useState(0)
  const requestKey = key === null ? null : `${key}#${version}`
  const [state, setState] = useState({ key: null, data: undefined, error: null })

  // A função mais recente, sem a pôr nas dependências (podia mudar a cada render)
  const loadRef = useRef(load)
  useEffect(() => {
    loadRef.current = load
  })

  useEffect(() => {
    if (requestKey === null) return
    let cancelled = false
    loadRef.current().then(
      (data) => !cancelled && setState({ key: requestKey, data, error: null }),
      (error) =>
        !cancelled &&
        setState((s) => ({
          key: requestKey,
          data: baseKey(s.key) === baseKey(requestKey) ? s.data : undefined,
          error,
        })),
    )
    return () => {
      cancelled = true
    }
  }, [requestKey])

  const reload = useCallback(() => setVersion((v) => v + 1), [])
  const setData = useCallback((data) => setState((s) => ({ key: s.key, data, error: null })), [])

  const current = state.key === requestKey
  return {
    data: state.data,
    error: current ? state.error : null,
    loading: requestKey !== null && !current,
    reload,
    setData,
  }
}
