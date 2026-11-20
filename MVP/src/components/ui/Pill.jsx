import { cn } from '@/lib/cn'
import { DOCUMENT_STATUS } from '@/lib/documentStatus'

const tones = {
  neutral: 'bg-surface-container text-on-surface',
  muted: 'bg-surface-container text-on-surface-variant',
  primary: 'bg-surface-container-high text-primary',
  positive: 'bg-surface-container text-tertiary',
  secure: 'bg-tertiary-container text-tertiary',
  danger: 'bg-error-container text-error',
  solid: 'bg-primary text-on-primary',
}

const dotColors = {
  neutral: 'bg-on-surface-variant',
  muted: 'bg-on-surface-variant',
  primary: 'bg-primary',
  positive: 'bg-tertiary',
  secure: 'bg-tertiary',
  danger: 'bg-error',
  solid: 'bg-on-primary',
}

/**
 * Pill/chip arredondado.
 *
 * @param {object} props
 * @param {'neutral'|'muted'|'primary'|'positive'|'secure'|'danger'|'solid'} [props.tone]
 * @param {React.ElementType} [props.icon] ícone lucide à esquerda
 * @param {boolean} [props.dot] ponto de cor à esquerda
 */
export function Pill({ tone = 'neutral', icon: Icon, dot = false, className, children, ...props }) {
  return (
    <span
      className={cn(
        'inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-xs font-semibold whitespace-nowrap',
        tones[tone],
        className,
      )}
      {...props}
    >
      {dot && <span className={cn('size-1.5 rounded-full', dotColors[tone])} aria-hidden="true" />}
      {Icon && <Icon className="size-3.5" strokeWidth={2} aria-hidden="true" />}
      {children}
    </span>
  )
}

/** Pill do estado de um documento. */
export function StatusPill({ status, className }) {
  const config = DOCUMENT_STATUS[status]
  if (!config) return null
  const { label, tone, icon: Icon, spin } = config

  return (
    <Pill tone={tone} className={className}>
      <Icon className={cn('size-3.5', spin && 'animate-spin')} strokeWidth={2} aria-hidden="true" />
      {label}
    </Pill>
  )
}
