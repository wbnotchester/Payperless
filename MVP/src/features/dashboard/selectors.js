// Cálculos do painel (RF19, RS01, tarefas 8.1–8.3), em funções puras.
//
// Regras fixadas no WBS (ANALISE_MVP_30 §2.3):
//  - só contam documentos CONFIRMADOS (T2_9 WP8; PMP l.146);
//  - cada documento conta no mês da sua data (`date`), não no mês em que foi carregado;
//  - um documento confirmado sem data ou sem valor não entra nos totais (fica em `incomplete`);
//  - 5 documentos recentes (8.3), totais por mês e por categoria (8.1, 8.2).
//
// A API simulada usa estas funções para responder a GET /api/dashboard. O backend Node.js deve
// devolver o mesmo resultado (calculado em SQL); os testes deste ficheiro servem de especificação.

export const MONTHS_IN_TREND = 6
export const RECENT_COUNT = 5

const MONTH_RE = /^(\d{4})-(0[1-9]|1[0-2])$/

export function isMonth(value) {
  return typeof value === 'string' && MONTH_RE.test(value)
}

/** Mês local de uma data: Date -> "2026-11". */
export function monthOf(date = new Date()) {
  return `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`
}

/** "2026-01", -1 -> "2025-12" */
export function shiftMonth(month, delta) {
  const [y, m] = month.split('-').map(Number)
  const index = y * 12 + (m - 1) + delta
  return `${Math.floor(index / 12)}-${String((index % 12) + 1).padStart(2, '0')}`
}

/** Os `count` meses que terminam em `month`, do mais antigo para o mais recente. */
export function monthsEndingAt(month, count = MONTHS_IN_TREND) {
  return Array.from({ length: count }, (_, i) => shiftMonth(month, i - count + 1))
}

/** Primeiro e último dia do mês: "2026-02" -> { from: "2026-02-01", to: "2026-02-28" } */
export function monthRange(month) {
  const [y, m] = month.split('-').map(Number)
  const lastDay = new Date(Date.UTC(y, m, 0)).getUTCDate()
  return { from: `${month}-01`, to: `${month}-${String(lastDay).padStart(2, '0')}` }
}

/**
 * Resumo do painel para um mês.
 *
 * @param {import('@/services/api/contract').PaperDocument[]} documents todos os documentos da conta
 * @param {string} month "AAAA-MM"
 * @returns {import('@/services/api/contract').DashboardSummary}
 */
export function summarize(documents, month) {
  const confirmed = documents.filter((doc) => doc.status === 'confirmed')
  const countable = confirmed.filter((doc) => doc.date && doc.amountCents !== null)
  const inMonth = (m) => countable.filter((doc) => doc.date.slice(0, 7) === m)
  const sum = (docs) => docs.reduce((total, doc) => total + doc.amountCents, 0)

  const current = inMonth(month)
  const previousMonth = shiftMonth(month, -1)

  const byCategory = new Map()
  for (const doc of current) {
    const entry = byCategory.get(doc.category) ?? {
      category: doc.category,
      totalCents: 0,
      count: 0,
    }
    entry.totalCents += doc.amountCents
    entry.count += 1
    byCategory.set(doc.category, entry)
  }

  const statusCount = (status) => documents.filter((doc) => doc.status === status).length

  return {
    month,
    totalCents: sum(current),
    documentCount: current.length,
    previousMonth,
    previousTotalCents: sum(inMonth(previousMonth)),
    // Maior primeiro; "sem categoria" (null) vai sempre para o fim
    byCategory: [...byCategory.values()].sort(
      (a, b) =>
        (a.category === null) - (b.category === null) ||
        b.totalCents - a.totalCents ||
        String(a.category).localeCompare(String(b.category)),
    ),
    monthly: monthsEndingAt(month).map((m) => {
      const docs = inMonth(m)
      return { month: m, totalCents: sum(docs), count: docs.length }
    }),
    counts: {
      confirmed: confirmed.length,
      needs_review: statusCount('needs_review'),
      processing: statusCount('processing'),
      failed: statusCount('failed'),
    },
    incomplete: confirmed.length - countable.length,
    recent: [...confirmed]
      .sort((a, b) => (b.confirmedAt ?? '').localeCompare(a.confirmedAt ?? ''))
      .slice(0, RECENT_COUNT),
  }
}

/**
 * Variação face ao mês anterior: 0.12 = +12 %. `null` quando o mês anterior não tem despesas
 * (não há base para comparar).
 */
export function monthOverMonth(summary) {
  if (!summary.previousTotalCents) return null
  return (summary.totalCents - summary.previousTotalCents) / summary.previousTotalCents
}
