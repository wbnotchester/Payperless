import { describe, expect, it } from 'vitest'
import { formatCurrency, formatDate, greeting } from './format'

// Intl usa espaços não separáveis; normalizamos para comparar
const plain = (text) => text.replace(/\s/g, ' ')

describe('formatCurrency', () => {
  it('converte cêntimos em euros no formato pt-PT', () => {
    expect(plain(formatCurrency(14250))).toBe('142,50 €')
    expect(plain(formatCurrency(0))).toBe('0,00 €')
    expect(plain(formatCurrency(1234567))).toBe('12 345,67 €')
  })

  it('mostra travessão quando não há valor', () => {
    expect(formatCurrency(null)).toBe('—')
    expect(formatCurrency(undefined)).toBe('—')
    expect(formatCurrency(Number.NaN)).toBe('—')
  })
})

describe('formatDate', () => {
  it('formata datas ISO como data local dd/mm/aaaa', () => {
    expect(formatDate('2026-05-12')).toBe('12/05/2026')
    expect(formatDate(new Date(2026, 0, 1))).toBe('01/01/2026')
  })

  it('mostra travessão em datas vazias ou inválidas', () => {
    expect(formatDate('')).toBe('—')
    expect(formatDate('não é data')).toBe('—')
  })
})

describe('greeting', () => {
  it('depende da hora do dia', () => {
    expect(greeting(new Date(2026, 0, 1, 9))).toBe('Bom dia')
    expect(greeting(new Date(2026, 0, 1, 15))).toBe('Boa tarde')
    expect(greeting(new Date(2026, 0, 1, 22))).toBe('Boa noite')
    expect(greeting(new Date(2026, 0, 1, 3))).toBe('Boa noite')
  })
})
