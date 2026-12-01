import { Link } from 'react-router'
import { categoryLabel } from '@/features/documents/labels'
import { cn } from '@/lib/cn'
import { formatCurrency, formatPercent } from '@/lib/format'
import { monthRange } from './selectors'

/**
 * Despesas do mês por categoria: barras horizontais ordenadas (maior primeiro), um só tom.
 * Cada linha mostra o nome e o valor (com a percentagem do mês) e, por baixo, a barra à escala
 * da maior categoria, por isso nada depende só da cor. "Sem categoria" fica em cinzento, no fim.
 * Cada categoria abre o arquivo filtrado por essa categoria e mês.
 *
 * @param {object} props
 * @param {{ category: string | null, totalCents: number, count: number }[]} props.data
 * @param {number} props.totalCents
 * @param {string} props.month
 */
export function CategoryBars({ data, totalCents, month }) {
  const max = Math.max(...data.map((d) => d.totalCents))
  const { from, to } = monthRange(month)

  return (
    <ul className="space-y-1">
      {data.map((item) => {
        const width = max > 0 ? (item.totalCents / max) * 100 : 0
        const share = totalCents > 0 ? item.totalCents / totalCents : 0
        const label = categoryLabel(item.category)
        const content = (
          <>
            <span
              className="col-start-1 row-start-1 min-w-0 truncate text-sm text-on-surface"
              title={label}
            >
              {label}
            </span>
            <span className="col-span-2 col-start-1 row-start-2 flex h-3 items-center">
              <span
                className={cn(
                  'block h-3 rounded-r-[4px] transition-opacity group-hover:opacity-80',
                  item.category === null ? 'bg-chart-axis' : 'bg-chart-accent',
                )}
                style={{ width: `${Math.max(width, 1)}%` }}
                aria-hidden="true"
              />
            </span>
            <span className="col-start-2 row-start-1 text-right text-sm whitespace-nowrap">
              <span className="font-semibold text-on-surface tabular-nums">
                {formatCurrency(item.totalCents)}
              </span>{' '}
              <span className="text-xs text-on-surface-variant tabular-nums">
                {formatPercent(share)}
              </span>
            </span>
          </>
        )
        const rowClass =
          'group grid grid-cols-[minmax(0,1fr)_auto] items-center gap-x-3 gap-y-1.5 rounded-lg px-2 py-2'

        return (
          <li key={item.category ?? 'none'}>
            {item.category ? (
              <Link
                to={`/app/documents?category=${item.category}&status=confirmed&from=${from}&to=${to}`}
                className={cn(
                  rowClass,
                  'transition hover:bg-surface-container-low focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
                )}
                aria-label={`${label}: ${formatCurrency(item.totalCents)}, ${formatPercent(share)} do mês. Ver documentos.`}
              >
                {content}
              </Link>
            ) : (
              <div className={rowClass}>{content}</div>
            )}
          </li>
        )
      })}
    </ul>
  )
}
