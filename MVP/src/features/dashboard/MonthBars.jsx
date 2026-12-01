import { useState } from 'react'
import { cn } from '@/lib/cn'
import { formatCurrency, formatMonth } from '@/lib/format'
import { niceScale } from './scale'

const compactEuros = new Intl.NumberFormat('pt-PT', {
  maximumFractionDigits: 0,
  notation: 'compact',
})

/**
 * Colunas dos últimos meses (forma "ênfase"): o mês escolhido no azul da marca, os outros
 * num azul claro do mesmo tom. Só o mês escolhido tem o valor escrito; os outros mostram-no no
 * tooltip (rato ou teclado) e na vista em tabela. Clicar numa coluna escolhe esse mês.
 *
 * @param {object} props
 * @param {{ month: string, totalCents: number, count: number }[]} props.data
 * @param {string} props.selected "AAAA-MM"
 * @param {(month: string) => void} [props.onSelect]
 */
export function MonthBars({ data, selected, onSelect }) {
  const [active, setActive] = useState(null)
  const { max, ticks } = niceScale(Math.max(...data.map((d) => d.totalCents / 100)))

  return (
    // pt-5: espaço por cima do gráfico para o valor da coluna escolhida quando chega ao máximo
    <div className="flex gap-2 pt-5">
      {/* Eixo dos valores */}
      <div className="relative h-44 w-12 shrink-0" aria-hidden="true">
        {ticks.map((tick) => (
          <span
            key={tick}
            className="absolute right-0 translate-y-1/2 text-[11px] text-on-surface-variant tabular-nums"
            style={{ bottom: `${(tick / max) * 100}%` }}
          >
            {compactEuros.format(tick)} €
          </span>
        ))}
      </div>

      <div className="min-w-0 flex-1">
        <div className="relative h-44">
          {/* Grelha: linhas finas e sólidas; a base um tom mais escura */}
          {ticks.map((tick) => (
            <div
              key={tick}
              aria-hidden="true"
              className={cn(
                'absolute inset-x-0 h-px',
                tick === 0 ? 'bg-chart-axis' : 'bg-chart-grid',
              )}
              style={{ bottom: `${(tick / max) * 100}%` }}
            />
          ))}

          <ul className="relative grid h-full grid-cols-6">
            {data.map((item, index) => {
              const isSelected = item.month === selected
              const height = (item.totalCents / 100 / max) * 100
              const label = `${formatMonth(item.month)}: ${formatCurrency(item.totalCents)}`
              return (
                <li key={item.month} className="relative h-full">
                  <button
                    type="button"
                    aria-label={label}
                    aria-pressed={isSelected}
                    onClick={() => onSelect?.(item.month)}
                    onPointerEnter={() => setActive(index)}
                    onPointerLeave={() => setActive(null)}
                    onFocus={() => setActive(index)}
                    onBlur={() => setActive(null)}
                    className="group relative flex h-full w-full flex-col items-center justify-end rounded-md px-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
                  >
                    {/* Posicionado por cima da coluna: no fluxo, encolhia a barra perto do máximo */}
                    {isSelected && item.totalCents > 0 && (
                      <span
                        className="absolute left-1/2 -translate-x-1/2 text-[11px] font-semibold whitespace-nowrap text-on-surface"
                        style={{ bottom: `calc(${height}% + 4px)` }}
                      >
                        {formatCurrency(item.totalCents)}
                      </span>
                    )}
                    {item.totalCents > 0 && (
                      <span
                        className={cn(
                          'block w-full max-w-6 rounded-t-[4px] transition-opacity group-hover:opacity-80',
                          isSelected ? 'bg-chart-accent' : 'bg-chart-muted',
                        )}
                        style={{ height: `${height}%` }}
                      />
                    )}
                  </button>

                  {active === index && (
                    <div
                      role="tooltip"
                      className={cn(
                        'pointer-events-none absolute bottom-full z-10 mb-1 rounded-lg bg-surface-container-lowest px-3 py-2 text-left whitespace-nowrap shadow-elevated ring-1 ring-outline-variant/40',
                        // nas pontas, encostado à borda para não sair do cartão no telemóvel
                        index === 0
                          ? 'left-0'
                          : index === data.length - 1
                            ? 'right-0'
                            : 'left-1/2 -translate-x-1/2',
                      )}
                    >
                      <p className="text-sm font-semibold text-on-surface">
                        {formatCurrency(item.totalCents)}
                      </p>
                      <p className="text-xs text-on-surface-variant">
                        {formatMonth(item.month)} · {item.count}{' '}
                        {item.count === 1 ? 'documento' : 'documentos'}
                      </p>
                    </div>
                  )}
                </li>
              )
            })}
          </ul>
        </div>

        {/* Eixo dos meses */}
        <ul className="mt-2 grid grid-cols-6" aria-hidden="true">
          {data.map((item) => (
            <li
              key={item.month}
              className={cn(
                'text-center text-xs',
                item.month === selected
                  ? 'font-semibold text-on-surface'
                  : 'text-on-surface-variant',
              )}
            >
              {formatMonth(item.month, { short: true })}
            </li>
          ))}
        </ul>
      </div>
    </div>
  )
}

/** Vista em tabela do mesmo gráfico (alternativa acessível). */
export function MonthTable({ data, selected }) {
  return (
    <table className="w-full text-sm">
      <thead>
        <tr className="text-left text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
          <th scope="col" className="pb-2 font-semibold">
            Mês
          </th>
          <th scope="col" className="pb-2 text-right font-semibold">
            Documentos
          </th>
          <th scope="col" className="pb-2 text-right font-semibold">
            Total
          </th>
        </tr>
      </thead>
      <tbody className="divide-y divide-outline-variant/30">
        {data.map((item) => (
          <tr key={item.month} className={cn(item.month === selected && 'font-semibold')}>
            <th scope="row" className="py-2 text-left font-normal first-letter:uppercase">
              {formatMonth(item.month)}
            </th>
            <td className="py-2 text-right tabular-nums">{item.count}</td>
            <td className="py-2 text-right tabular-nums">{formatCurrency(item.totalCents)}</td>
          </tr>
        ))}
      </tbody>
    </table>
  )
}
