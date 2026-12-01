import { CircleAlert, CircleCheck, Info, X } from 'lucide-react'
import { cn } from '@/lib/cn'

/** Estado vazio: ícone, título, descrição e ação opcional. */
export function EmptyState({ icon: Icon, title, description, action, className }) {
  return (
    <div
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl bg-surface-container-low px-6 py-12 text-center',
        className,
      )}
    >
      {Icon && (
        <span className="inline-flex size-12 items-center justify-center rounded-full bg-surface-container-lowest text-primary shadow-card">
          <Icon className="size-5" strokeWidth={1.75} aria-hidden="true" />
        </span>
      )}
      <div className="max-w-sm space-y-1">
        <h2 className="font-display text-base font-semibold text-on-surface">{title}</h2>
        {description && <p className="text-sm text-on-surface-variant">{description}</p>}
      </div>
      {action}
    </div>
  )
}

/** Bloco de carregamento. Usar com tamanho explícito: <Skeleton className="h-4 w-32" /> */
export function Skeleton({ className }) {
  return (
    <div
      className={cn('animate-pulse rounded-md bg-surface-container', className)}
      aria-hidden="true"
    />
  )
}

const alertTones = {
  info: { box: 'bg-surface-container-low text-on-surface', icon: Info, iconColor: 'text-primary' },
  success: {
    box: 'bg-tertiary-container text-on-surface',
    icon: CircleCheck,
    iconColor: 'text-tertiary',
  },
  error: { box: 'bg-error-container text-on-surface', icon: CircleAlert, iconColor: 'text-error' },
}

/**
 * Mensagem em linha (sucesso, informação ou erro).
 * Sucesso/informação são anunciados com role="status"; erros com role="alert".
 */
export function Alert({ tone = 'info', title, children, onDismiss, action, className }) {
  const { box, icon: Icon, iconColor } = alertTones[tone]
  return (
    <div
      role={tone === 'error' ? 'alert' : 'status'}
      className={cn('flex items-start gap-3 rounded-xl px-4 py-3 text-sm', box, className)}
    >
      <Icon className={cn('mt-0.5 size-4 shrink-0', iconColor)} aria-hidden="true" />
      <div className="min-w-0 flex-1 space-y-0.5">
        {title && <p className="font-semibold">{title}</p>}
        {children && <div className="text-on-surface-variant">{children}</div>}
      </div>
      {action}
      {onDismiss && (
        <button
          type="button"
          onClick={onDismiss}
          aria-label="Fechar mensagem"
          className="-m-1 inline-flex size-7 shrink-0 items-center justify-center rounded-md text-on-surface-variant hover:bg-black/5 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          <X className="size-4" aria-hidden="true" />
        </button>
      )}
    </div>
  )
}
