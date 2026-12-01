import { describe, expect, it } from 'vitest'
import { niceScale } from './scale'

describe('niceScale', () => {
  it('arredonda o máximo para um passo limpo', () => {
    expect(niceScale(805.54)).toEqual({ max: 900, ticks: [0, 300, 600, 900] })
    expect(niceScale(721.05)).toEqual({ max: 750, ticks: [0, 250, 500, 750] })
    expect(niceScale(45)).toEqual({ max: 60, ticks: [0, 20, 40, 60] })
    expect(niceScale(3)).toEqual({ max: 3, ticks: [0, 1, 2, 3] })
  })

  it('sem valores usa uma escala por omissão', () => {
    expect(niceScale(0)).toEqual({ max: 100, ticks: [0, 50, 100] })
  })

  it('o máximo cobre sempre o maior valor', () => {
    for (const value of [1, 9.99, 10, 99, 101, 1234.5, 65000, 999999]) {
      expect(niceScale(value).max).toBeGreaterThanOrEqual(value)
    }
  })
})
