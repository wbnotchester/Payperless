// Conversão entre o texto que o utilizador escreve e cêntimos inteiros (o modelo nunca usa floats).

/**
 * "1 234,56" | "1.234,56" | "54,2" | "54.20" | "54" -> cêntimos inteiros.
 * Devolve `null` para texto vazio e `NaN` para texto inválido ou negativo.
 *
 * Regra para o separador: o último "," ou "." seguido de 1–2 dígitos no fim é o decimal;
 * os outros pontos/espaços são separadores de milhares.
 */
export function parseAmountToCents(input) {
  const text = String(input ?? '')
    .replace(/[\s\u00a0€]/g, '')
    .trim()
  if (!text) return null
  if (!/^\d[\d.,]*$/.test(text)) return Number.NaN

  const decimal = /[.,](\d{1,2})$/.exec(text)
  const rawInteger = decimal ? text.slice(0, decimal.index) : text
  // Parte inteira: só dígitos, ou grupos de milhares com ponto ("1.234.567").
  // "1,234" e "12,3,4" são ambíguos → inválidos.
  if (!/^\d+$/.test(rawInteger) && !/^\d{1,3}(\.\d{3})+$/.test(rawInteger)) return Number.NaN
  const integerPart = rawInteger.replace(/\./g, '')

  const cents = decimal ? decimal[1].padEnd(2, '0') : '00'
  const value = Number(integerPart) * 100 + Number(cents)
  return Number.isSafeInteger(value) ? value : Number.NaN
}

/** 5420 -> "54,20" (para preencher um input). */
export function centsToInput(amountCents) {
  if (amountCents == null) return ''
  const euros = Math.trunc(amountCents / 100)
  const cents = String(amountCents % 100).padStart(2, '0')
  return `${euros},${cents}`
}
