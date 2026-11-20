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
