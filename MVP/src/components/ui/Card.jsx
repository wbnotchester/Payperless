import { cn } from '@/lib/cn'

const paddings = {
  none: '',
  sm: 'p-4',
  md: 'p-5',
  lg: 'p-6 sm:p-8',
}

/** Card branco, raio 12 px, sombra muito leve e sem borda (como nos mockups). */
export function Card({
  as: Component = 'div',
  padding = 'md',
  elevated = false,
  className,
  ...props
}) {
  return (
    <Component
      className={cn(
        'rounded-xl bg-surface-container-lowest',
        elevated ? 'shadow-elevated' : 'shadow-card',
        paddings[padding],
        className,
      )}
      {...props}
    />
  )
}

/** Cabeçalho de painel: título + elementos opcionais à direita. */
export function CardHeader({ title, description, actions, className }) {
  return (
    <div className={cn('flex flex-wrap items-start justify-between gap-3', className)}>
      <div className="min-w-0">
        <h2 className="font-display text-lg font-semibold tracking-tight text-on-surface">
          {title}
        </h2>
        {description && <p className="mt-0.5 text-sm text-on-surface-variant">{description}</p>}
      </div>
      {actions && <div className="flex shrink-0 items-center gap-2">{actions}</div>}
    </div>
  )
}

const iconTones = {
  neutral: 'bg-surface-container text-primary',
  high: 'bg-surface-container-high text-primary',
  positive: 'bg-surface-container text-tertiary',
  danger: 'bg-error-container text-error',
}

/**
 * Cartão de indicador (KPI) do painel.
 *
 * @param {object} props
 * @param {string} props.label rótulo em maiúsculas
 * @param {React.ElementType} [props.icon] ícone lucide
 * @param {'neutral'|'high'|'positive'|'danger'} [props.iconTone]
 * @param {React.ReactNode} props.value valor principal
 * @param {React.ReactNode} [props.suffix] texto ao lado do valor
 * @param {React.ReactNode} [props.children] conteúdo por baixo do valor
 */
export function KpiCard({
  label,
  icon: Icon,
  iconTone = 'neutral',
  value,
  suffix,
  children,
  className,
}) {
  return (
    <Card padding="sm" className={cn('flex flex-col gap-3', className)}>
      <div className="flex items-start justify-between gap-2">
        <p className="text-[11px] font-semibold tracking-wider text-on-surface-variant uppercase">
          {label}
        </p>
        {Icon && (
          <span
            className={cn(
              'inline-flex size-8 shrink-0 items-center justify-center rounded-lg',
              iconTones[iconTone],
            )}
            aria-hidden="true"
          >
            <Icon className="size-4" strokeWidth={1.75} />
          </span>
        )}
      </div>
      <div className="flex flex-wrap items-baseline gap-x-2 gap-y-1">
        <div className="font-display text-3xl font-bold tracking-tight whitespace-nowrap text-on-surface">
          {value}
        </div>
        {suffix && <span className="text-sm text-on-surface-variant">{suffix}</span>}
      </div>
      {children}
    </Card>
  )
}
