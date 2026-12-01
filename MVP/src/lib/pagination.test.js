import { describe, expect, it } from 'vitest'
import { pageList } from './pagination'

describe('pageList', () => {
  it('mostra todas as páginas quando são poucas', () => {
    expect(pageList(1, 1)).toEqual([1])
    expect(pageList(3, 7)).toEqual([1, 2, 3, 4, 5, 6, 7])
  })

  it('abrevia com reticências à volta da página atual', () => {
    expect(pageList(1, 12)).toEqual([1, 2, '…', 12])
    expect(pageList(6, 12)).toEqual([1, '…', 5, 6, 7, '…', 12])
    expect(pageList(12, 12)).toEqual([1, '…', 11, 12])
    expect(pageList(3, 12)).toEqual([1, 2, 3, 4, '…', 12])
  })
})
