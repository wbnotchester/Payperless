/**
 * Escala "redonda" para o eixo dos valores: devolve o máximo e os ticks.
 * 805,54 € -> { max: 900, ticks: [0, 300, 600, 900] } (em euros)
 */
export function niceScale(maxValue, tickCount = 3) {
  if (!(maxValue > 0)) return { max: 100, ticks: [0, 50, 100] }
  const raw = maxValue / tickCount
  const magnitude = 10 ** Math.floor(Math.log10(raw))
  const step = [1, 2, 2.5, 3, 4, 5, 6, 8, 10].map((f) => f * magnitude).find((s) => s >= raw)
  const max = step * tickCount
  return { max, ticks: Array.from({ length: tickCount + 1 }, (_, i) => i * step) }
}
