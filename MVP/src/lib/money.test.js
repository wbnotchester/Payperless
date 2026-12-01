import { describe, expect, it } from 'vitest'
import { centsToInput, parseAmountToCents } from './money'

describe('parseAmountToCents', () => {
  it.each([
    ['54,20', 5420],
    ['54,2', 5420],
    ['54.20', 5420],
    ['54', 5400],
    ['0,99', 99],
    ['1 234,56', 123456],
    ['1.234,56', 123456],
    ['1.234', 123400],
    ['1 234,50 €', 123450],
    ['  12,30€ ', 1230],
  ])('%s -> %i', (input, expected) => {
    expect(parseAmountToCents(input)).toBe(expected)
  })

  it('texto vazio é null (campo por preencher)', () => {
    expect(parseAmountToCents('')).toBeNull()
    expect(parseAmountToCents('   ')).toBeNull()
    expect(parseAmountToCents(null)).toBeNull()
  })

  it.each(['abc', '-5', '12,345', '1,234', '12,3,4', '1e3'])('rejeita %s', (input) => {
    expect(parseAmountToCents(input)).toBeNaN()
  })
})

describe('centsToInput', () => {
  it('converte cêntimos para o formato do input', () => {
    expect(centsToInput(5420)).toBe('54,20')
    expect(centsToInput(5)).toBe('0,05')
    expect(centsToInput(123456)).toBe('1234,56')
    expect(centsToInput(null)).toBe('')
  })

  it('ida e volta sem perder cêntimos', () => {
    for (const cents of [0, 1, 99, 100, 6842, 65000, 999999]) {
      expect(parseAmountToCents(centsToInput(cents))).toBe(cents)
    }
  })
})
