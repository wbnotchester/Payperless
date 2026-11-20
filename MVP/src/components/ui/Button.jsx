import { Loader2 } from 'lucide-react'
import { cn } from '@/lib/cn'

const base =
  'inline-flex items-center justify-center gap-2 whitespace-nowrap font-semibold transition ' +
  'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40 focus-visible:ring-offset-2 ' +
  'disabled:pointer-events-none disabled:opacity-50 aria-disabled:pointer-events-none aria-disabled:opacity-50 ' +
  'active:scale-[.98]'

const buttonVariants = {
  // App
  primary: 'bg-primary text-on-primary shadow-sm hover:bg-primary/90',
  tonal: 'bg-surface-container-low text-on-surface hover:bg-surface-container',
  ghost: 'text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface',
  outline:
    'bg-surface-container-lowest text-primary shadow-sm ring-1 ring-outline-variant/50 hover:bg-surface-container-low',
  danger: 'bg-error text-white shadow-sm hover:bg-error/90',
  // Landing
  dark: 'bg-zinc-950 text-white shadow-sm hover:bg-zinc-800',
  subtle: 'border border-zinc-200 bg-zinc-100 text-zinc-800 hover:bg-zinc-200',
}

const buttonSizes = {
  sm: 'h-8 rounded-md px-3 text-xs',
  md: 'h-10 rounded-lg px-4 text-sm',
  lg: 'h-12 rounded-lg px-6 font-display text-base font-bold tracking-tight',
}

/**
 * Botão base. Aceita `as` para renderizar outro elemento (ex.: `Link` do router).
 *
 * @param {object} props
 * @param {'primary'|'tonal'|'ghost'|'outline'|'danger'|'dark'|'subtle'} [props.variant]
 * @param {'sm'|'md'|'lg'} [props.size]
 * @param {boolean} [props.loading] mostra spinner e desativa o botão
 * @param {boolean} [props.fullWidth]
 * @param {React.ElementType} [props.as]
 */
export function Button({
  as: Component = 'button',
  variant = 'primary',
  size = 'md',
  loading = false,
  fullWidth = false,
  disabled,
  className,
  children,
  ...props
}) {
  const isButton = Component === 'button'
  const isDisabled = disabled || loading

  return (
    <Component
      className={cn(
        base,
        buttonVariants[variant],
        buttonSizes[size],
        fullWidth && 'w-full',
        className,
      )}
      {...(isButton ? { type: props.type ?? 'button', disabled: isDisabled } : {})}
      {...(!isButton && isDisabled ? { 'aria-disabled': true, tabIndex: -1 } : {})}
      aria-busy={loading || undefined}
      {...props}
    >
      {loading && <Loader2 className="size-4 animate-spin" aria-hidden="true" />}
      {children}
    </Component>
  )
}
