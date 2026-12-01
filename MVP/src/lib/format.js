// Formatação PT-PT. Os valores monetários circulam sempre em cêntimos inteiros
// (ver modelo PaperDocument em analise/ANALISE_MVP_30.md §7.4).

const currencyFormatter = new Intl.NumberFormat('pt-PT', {
  style: 'currency',
  currency: 'EUR',
})

const dateFormatter = new Intl.DateTimeFormat('pt-PT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
})

/** 14250 -> "142,50 €" */
export function formatCurrency(amountCents) {
  if (amountCents == null || Number.isNaN(amountCents)) return '—'
  return currencyFormatter.format(amountCents / 100)
}

/** "2026-05-12" | Date -> "12/05/2026" */
export function formatDate(value) {
  if (!value) return '—'
  const date = value instanceof Date ? value : parseDate(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateFormatter.format(date)
}

const dateTimeFormatter = new Intl.DateTimeFormat('pt-PT', {
  day: '2-digit',
  month: '2-digit',
  year: 'numeric',
  hour: '2-digit',
  minute: '2-digit',
})

/** Instante ISO 8601 -> "20/11/2026, 15:02" (hora local) */
export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(value)
  if (Number.isNaN(date.getTime())) return '—'
  return dateTimeFormatter.format(date)
}

/** "2026-11" -> "novembro de 2026"; com { short: true } -> "nov." */
export function formatMonth(month, { short = false } = {}) {
  const [y, m] = month.split('-').map(Number)
  const date = new Date(y, m - 1, 1)
  return short
    ? new Intl.DateTimeFormat('pt-PT', { month: 'short' }).format(date)
    : new Intl.DateTimeFormat('pt-PT', { month: 'long', year: 'numeric' }).format(date)
}

/** Percentagem inteira pt-PT: 0.953 -> "95%" */
export function formatPercent(ratio) {
  return new Intl.NumberFormat('pt-PT', { style: 'percent', maximumFractionDigits: 0 }).format(
    ratio,
  )
}

// "AAAA-MM-DD" é lido como data local (new Date() leria como UTC e podia recuar um dia)
function parseDate(value) {
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(value)
  if (match) return new Date(Number(match[1]), Number(match[2]) - 1, Number(match[3]))
  return new Date(value)
}

/** "Bom dia" / "Boa tarde" / "Boa noite" consoante a hora local */
export function greeting(date = new Date()) {
  const hour = date.getHours()
  if (hour >= 6 && hour < 12) return 'Bom dia'
  if (hour >= 12 && hour < 20) return 'Boa tarde'
  return 'Boa noite'
}
