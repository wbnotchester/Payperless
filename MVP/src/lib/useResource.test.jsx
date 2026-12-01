import { act, renderHook, waitFor } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import { useResource } from './useResource'

describe('useResource', () => {
  it('mantém os dados anteriores enquanto o pedido seguinte carrega', async () => {
    let resolveSecond
    const { result, rerender } = renderHook(({ k, load }) => useResource(k, load), {
      initialProps: { k: 'a', load: () => Promise.resolve('dados de a') },
    })
    await waitFor(() => expect(result.current.data).toBe('dados de a'))

    rerender({ k: 'b', load: () => new Promise((resolve) => (resolveSecond = resolve)) })
    expect(result.current).toMatchObject({ data: 'dados de a', loading: true })

    await act(async () => resolveSecond('dados de b'))
    expect(result.current).toMatchObject({ data: 'dados de b', loading: false })
  })

  it('não mostra dados de outra chave quando o pedido novo falha', async () => {
    const { result, rerender } = renderHook(({ k, load }) => useResource(k, load), {
      initialProps: { k: 'painel:2026-12', load: () => Promise.resolve('dezembro') },
    })
    await waitFor(() => expect(result.current.data).toBe('dezembro'))

    rerender({ k: 'painel:2026-11', load: () => Promise.reject(new Error('Falha de rede')) })
    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error))
    expect(result.current.data).toBeUndefined()
  })

  it('num reload que falha mantém os dados da mesma chave e devolve o erro', async () => {
    let fail = false
    const load = () => (fail ? Promise.reject(new Error('Falha de rede')) : Promise.resolve('doc'))
    const { result } = renderHook(() => useResource('documento:1', load))
    await waitFor(() => expect(result.current.data).toBe('doc'))

    fail = true
    act(() => result.current.reload())
    await waitFor(() => expect(result.current.error).toBeInstanceOf(Error))
    expect(result.current.data).toBe('doc')
  })
})
