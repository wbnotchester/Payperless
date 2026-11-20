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
