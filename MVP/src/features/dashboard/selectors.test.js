import { describe, expect, it } from 'vitest'
import {
  monthOf,
  monthOverMonth,
  monthRange,
  monthsEndingAt,
  shiftMonth,
  summarize,
} from './selectors'

let seq = 0
function doc(overrides = {}) {
  seq++
  return {
    id: `d${seq}`,
    ownerId: 'u_ana',
    status: 'confirmed',
    type: 'invoice',
    issuer: `Entidade ${seq}`,
    date: '2026-11-10',
    amountCents: 1000,
    category: 'utilities',
    confirmedAt: `2026-11-20T10:00:${String(seq % 60).padStart(2, '0')}Z`,
    ...overrides,
  }
}

describe('meses', () => {
  it('desloca meses, incluindo a mudança de ano', () => {
    expect(shiftMonth('2026-11', 1)).toBe('2026-12')
    expect(shiftMonth('2026-12', 1)).toBe('2027-01')
    expect(shiftMonth('2026-01', -1)).toBe('2025-12')
    expect(shiftMonth('2026-03', -14)).toBe('2025-01')
  })

  it('lista os 6 meses que terminam no mês pedido', () => {
    expect(monthsEndingAt('2026-02')).toEqual([
      '2025-09',
      '2025-10',
      '2025-11',
      '2025-12',
      '2026-01',
      '2026-02',
    ])
  })

  it('dá o intervalo de datas do mês (anos bissextos incluídos)', () => {
    expect(monthRange('2026-02')).toEqual({ from: '2026-02-01', to: '2026-02-28' })
    expect(monthRange('2028-02')).toEqual({ from: '2028-02-01', to: '2028-02-29' })
    expect(monthRange('2026-12')).toEqual({ from: '2026-12-01', to: '2026-12-31' })
  })

  it('usa a data local', () => {
    expect(monthOf(new Date(2026, 11, 31, 23, 59))).toBe('2026-12')
  })
})

describe('summarize (RF19, RS01)', () => {
  it('soma só documentos confirmados do mês, pela data do documento', () => {
    const summary = summarize(
      [
        doc({ amountCents: 6842 }),
        doc({ amountCents: 3999 }),
        doc({ status: 'needs_review', amountCents: 99999 }),
        doc({ status: 'processing', amountCents: null, date: null }),
        doc({ date: '2026-10-31', amountCents: 500 }),
      ],
      '2026-11',
    )
    expect(summary.totalCents).toBe(10841)
    expect(summary.documentCount).toBe(2)
    expect(summary.previousMonth).toBe('2026-10')
    expect(summary.previousTotalCents).toBe(500)
    expect(summary.counts).toEqual({ confirmed: 3, needs_review: 1, processing: 1, failed: 0 })
  })

  it('agrupa por categoria, maior primeiro, "sem categoria" no fim', () => {
    const summary = summarize(
      [
        doc({ category: 'food', amountCents: 2000 }),
        doc({ category: null, amountCents: 9000 }),
        doc({ category: 'housing', amountCents: 65000 }),
        doc({ category: 'food', amountCents: 1500 }),
      ],
      '2026-11',
    )
    expect(summary.byCategory).toEqual([
      { category: 'housing', totalCents: 65000, count: 1 },
      { category: 'food', totalCents: 3500, count: 2 },
      { category: null, totalCents: 9000, count: 1 },
    ])
  })

  it('evolução dos últimos 6 meses, com zeros nos meses sem despesas', () => {
    const summary = summarize(
      [
        doc({ date: '2026-07-05', amountCents: 100 }),
        doc({ date: '2026-11-05', amountCents: 300 }),
      ],
      '2026-11',
    )
    expect(summary.monthly).toEqual([
      { month: '2026-06', totalCents: 0, count: 0 },
      { month: '2026-07', totalCents: 100, count: 1 },
      { month: '2026-08', totalCents: 0, count: 0 },
      { month: '2026-09', totalCents: 0, count: 0 },
      { month: '2026-10', totalCents: 0, count: 0 },
      { month: '2026-11', totalCents: 300, count: 1 },
    ])
  })

  it('documentos confirmados sem data ou sem valor não entram nos totais', () => {
    const summary = summarize(
      [doc({ amountCents: null }), doc({ date: null }), doc({ amountCents: 700 })],
      '2026-11',
    )
    expect(summary.totalCents).toBe(700)
    expect(summary.incomplete).toBe(2)
    expect(summary.counts.confirmed).toBe(3)
  })

  it('os 5 recentes são os últimos confirmados', () => {
    const docs = Array.from({ length: 7 }, (_, i) =>
      doc({ issuer: `E${i}`, confirmedAt: `2026-11-2${i}T10:00:00Z` }),
    )
    docs.push(doc({ status: 'needs_review', confirmedAt: null, issuer: 'Por rever' }))
    const summary = summarize(docs, '2026-11')
    expect(summary.recent.map((d) => d.issuer)).toEqual(['E6', 'E5', 'E4', 'E3', 'E2'])
  })

  it('confirmar ou corrigir um documento altera os totais', () => {
    const pending = doc({ status: 'needs_review', amountCents: 2500, category: 'food' })
    const before = summarize([pending], '2026-11')
    expect(before.totalCents).toBe(0)

    const confirmed = { ...pending, status: 'confirmed' }
    expect(summarize([confirmed], '2026-11').totalCents).toBe(2500)

    const corrected = { ...confirmed, amountCents: 2000, category: 'leisure' }
    const after = summarize([corrected], '2026-11')
    expect(after.totalCents).toBe(2000)
    expect(after.byCategory).toEqual([{ category: 'leisure', totalCents: 2000, count: 1 }])
  })

  it('variação face ao mês anterior', () => {
    expect(monthOverMonth({ totalCents: 1100, previousTotalCents: 1000 })).toBeCloseTo(0.1)
    expect(monthOverMonth({ totalCents: 500, previousTotalCents: 1000 })).toBeCloseTo(-0.5)
    expect(monthOverMonth({ totalCents: 500, previousTotalCents: 0 })).toBeNull()
  })
})
