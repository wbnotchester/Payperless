import { ChevronLeft, ChevronRight } from 'lucide-react'
import { cn } from '@/lib/cn'
import { pageList } from '@/lib/pagination'

const itemBase =
  'inline-flex h-8 min-w-8 items-center justify-center gap-1 rounded-md px-2 text-xs font-semibold transition ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 ' +
  'disabled:pointer-events-none disabled:opacity-40'

/**
 * Paginação: "A mostrar 1–10 de 48" + Anterior / páginas / Seguinte.
 *
 * @param {object} props
 * @param {number} props.page começa em 1
 * @param {number} props.pageSize
 * @param {number} props.total
 * @param {(page: number) => void} props.onChange
 */
export function Pagination({ page, pageSize, total, onChange, className }) {
  const pageCount = Math.max(1, Math.ceil(total / pageSize))
  const first = total === 0 ? 0 : (page - 1) * pageSize + 1
  const last = Math.min(total, page * pageSize)

  return (
    <nav
      aria-label="Paginação"
      className={cn('flex flex-wrap items-center justify-between gap-3', className)}
    >
      <p className="text-xs text-on-surface-variant">
        A mostrar {first}–{last} de {total}
      </p>
      {pageCount > 1 && (
        <ul className="flex items-center gap-1">
          <li>
            <button
              type="button"
              className={cn(itemBase, 'text-on-surface-variant hover:bg-surface-container-low')}
              disabled={page <= 1}
              onClick={() => onChange(page - 1)}
            >
              <ChevronLeft className="size-4" aria-hidden="true" />
              <span className="hidden sm:inline">Anterior</span>
              <span className="sr-only sm:hidden">Página anterior</span>
            </button>
          </li>
          {pageList(page, pageCount).map((item, index) =>
            item === '…' ? (
              <li key={`gap-${index}`} className="px-1 text-xs text-on-surface-variant">
                …
              </li>
            ) : (
              <li key={item}>
                <button
                  type="button"
                  aria-current={item === page ? 'page' : undefined}
                  aria-label={`Página ${item}`}
                  className={cn(
                    itemBase,
                    item === page
                      ? 'bg-primary text-on-primary'
                      : 'text-on-surface hover:bg-surface-container-low',
                  )}
                  onClick={() => onChange(item)}
                >
                  {item}
                </button>
              </li>
            ),
          )}
          <li>
            <button
              type="button"
              className={cn(itemBase, 'text-on-surface-variant hover:bg-surface-container-low')}
              disabled={page >= pageCount}
              onClick={() => onChange(page + 1)}
            >
              <span className="hidden sm:inline">Seguinte</span>
              <span className="sr-only sm:hidden">Página seguinte</span>
              <ChevronRight className="size-4" aria-hidden="true" />
            </button>
          </li>
        </ul>
      )}
    </nav>
  )
}
