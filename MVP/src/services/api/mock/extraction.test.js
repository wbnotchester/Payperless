import { describe, expect, it } from 'vitest'
import { extractFromName, simulateExtraction, valuesFromExtraction } from './extraction'
import { SAMPLE_DOCUMENTS } from './fixtures'

const values = (name) => valuesFromExtraction(extractFromName(name))

describe('extractFromName', () => {
  it('reconhece tipo, categoria, data completa e valor', () => {
    expect(values('Fatura_Água_20261103_23.45eur.pdf')).toEqual({
      type: 'invoice',
      issuer: null,
      date: '2026-11-03',
      amountCents: 2345,
      category: 'utilities',
    })
  })

  it('não inventa: datas incompletas ou impossíveis ficam por identificar', () => {
    expect(values('fatura-luz-2026-11.pdf').date).toBeNull()
    expect(values('fatura-2026-02-30.pdf').date).toBeNull()
  })

  it('um nome sem pistas deixa tudo por identificar', () => {
    const result = extractFromName('scan0001.pdf')
    for (const key of ['type', 'issuer', 'date', 'amountCents', 'category']) {
      expect(result[key]).toEqual({ value: null, status: 'not_identified' })
    }
  })
})

describe('simulateExtraction', () => {
  it('usa as anotações dos documentos de exemplo', () => {
    for (const sample of SAMPLE_DOCUMENTS) {
      const result = simulateExtraction({ name: sample.name })
      expect(result.failed).toBe(Boolean(sample.fail))
      if (!sample.fail) {
        expect(result.extraction.issuer.value).toBe(sample.fields.issuer.value)
        expect(result.extraction.text).toBe(sample.lines.join('\n'))
      }
    }
  })

  it('os exemplos têm nomes únicos e valores coerentes com o contrato', () => {
    const names = SAMPLE_DOCUMENTS.map((s) => s.name)
    expect(new Set(names).size).toBe(names.length)
    for (const sample of SAMPLE_DOCUMENTS.filter((s) => s.fields)) {
      const { amountCents, date } = sample.fields
      if (amountCents.value !== null) expect(Number.isInteger(amountCents.value)).toBe(true)
      if (date.value !== null) expect(date.value).toMatch(/^\d{4}-\d{2}-\d{2}$/)
    }
  })
})
