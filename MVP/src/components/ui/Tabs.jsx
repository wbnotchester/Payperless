import { useRef } from 'react'
import { cn } from '@/lib/cn'

function moveFocus(event, items, value, onChange, refs) {
  const keys = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }
  let nextIndex
  const current = items.findIndex((item) => item.value === value)

  if (event.key in keys) nextIndex = (current + keys[event.key] + items.length) % items.length
  else if (event.key === 'Home') nextIndex = 0
  else if (event.key === 'End') nextIndex = items.length - 1
  else return

  event.preventDefault()
  onChange(items[nextIndex].value)
  refs.current[nextIndex]?.focus()
}

/**
 * Tabs em pill (filtros por tipo no arquivo).
 *
 * @param {object} props
 * @param {{ value: string, label: string, count?: number }[]} props.items
 * @param {string} props.value
 * @param {(value: string) => void} props.onChange
 * @param {string} props.label nome acessível do grupo
 */
export function Tabs({ items, value, onChange, label, className }) {
  const refs = useRef([])

  return (
    <div role="tablist" aria-label={label} className={cn('flex flex-wrap gap-2', className)}>
      {items.map((item, index) => {
        const selected = item.value === value
        return (
          <button
            key={item.value}
            ref={(el) => (refs.current[index] = el)}
            type="button"
            role="tab"
            aria-selected={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => moveFocus(event, items, value, onChange, refs)}
            className={cn(
              'inline-flex h-8 items-center gap-1 rounded-full px-3.5 text-xs font-semibold transition',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2',
              selected
                ? 'bg-primary text-on-primary'
                : 'bg-surface-container text-on-surface hover:bg-surface-container-high',
            )}
          >
            {item.label}
            {/* espaço para o nome acessível ficar "Faturas (18)" e não "Faturas(18)" */}
            {item.count != null && ' '}
            {item.count != null && (
              <span className={selected ? 'opacity-90' : 'text-on-surface-variant'}>
                ({item.count})
              </span>
            )}
          </button>
        )
      })}
    </div>
  )
}

/**
 * Controlo segmentado (ex.: período Mês / Trimestre / Ano no painel).
 */
export function SegmentedControl({ items, value, onChange, label, className }) {
  const refs = useRef([])

  return (
    <div
      role="radiogroup"
      aria-label={label}
      className={cn('inline-flex rounded-lg bg-surface-container p-1', className)}
    >
      {items.map((item, index) => {
        const selected = item.value === value
        return (
          <button
            key={item.value}
            ref={(el) => (refs.current[index] = el)}
            type="button"
            role="radio"
            aria-checked={selected}
            tabIndex={selected ? 0 : -1}
            onClick={() => onChange(item.value)}
            onKeyDown={(event) => moveFocus(event, items, value, onChange, refs)}
            className={cn(
              'h-8 rounded-md px-3 text-xs transition',
              'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40',
              selected
                ? 'bg-surface-container-lowest font-semibold text-on-surface shadow-sm'
                : 'text-on-surface-variant hover:text-on-surface',
            )}
          >
            {item.label}
          </button>
        )
      })}
    </div>
  )
}
