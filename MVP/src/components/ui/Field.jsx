import { Children, cloneElement, isValidElement, useId, useState } from 'react'
import { Eye, EyeOff } from 'lucide-react'
import { cn } from '@/lib/cn'

// Desvio consciente ao mockup: os inputs têm borda `outline` (#707881) para garantir
// contraste ≥ 3:1 (WCAG 1.4.11). No mockup são brancos sobre branco, sem borda.
const controlBase =
  'w-full rounded-lg border border-outline bg-surface-container-lowest text-sm text-on-surface ' +
  'placeholder:text-on-surface-variant transition ' +
  'focus:border-primary focus:outline-none focus:ring-2 focus:ring-primary/30 ' +
  'disabled:cursor-not-allowed disabled:bg-surface-container-low disabled:opacity-60 ' +
  'aria-invalid:border-error aria-invalid:focus:ring-error/30'

/**
 * Agrupa label + controlo + ajuda/erro e liga-os por id/aria-describedby.
 * O controlo filho recebe automaticamente `id`, `aria-describedby` e `aria-invalid`.
 */
export function Field({ label, hint, error, action, className, children }) {
  const id = useId()
  const hintId = hint ? `${id}-hint` : undefined
  const errorId = error ? `${id}-error` : undefined
  const describedBy = [hintId, errorId].filter(Boolean).join(' ') || undefined

  const control = Children.only(children)

  return (
    <div className={cn('flex flex-col gap-1.5', className)}>
      <div className="flex flex-wrap items-center justify-between gap-x-2 gap-y-1">
        <label htmlFor={id} className="text-[13px] font-semibold text-on-surface">
          {label}
        </label>
        {action}
      </div>
      {isValidElement(control)
        ? cloneElement(control, {
            id,
            'aria-describedby': describedBy,
            'aria-invalid': error ? true : undefined,
          })
        : control}
      {hint && !error && (
        <p id={hintId} className="text-xs text-on-surface-variant">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} role="alert" className="text-xs font-medium text-error">
          {error}
        </p>
      )}
    </div>
  )
}

/**
 * Input de texto. `icon` é um componente lucide mostrado à esquerda.
 */
export function Input({ icon: Icon, endAdornment, className, ...props }) {
  if (!Icon && !endAdornment) {
    return <input className={cn(controlBase, 'h-10 px-3', className)} {...props} />
  }

  return (
    <div className="relative">
      {Icon && (
        <Icon
          className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-on-surface-variant"
          aria-hidden="true"
        />
      )}
      <input
        className={cn(
          controlBase,
          'h-10',
          Icon ? 'pl-10' : 'pl-3',
          endAdornment ? 'pr-11' : 'pr-3',
          className,
        )}
        {...props}
      />
      {endAdornment && (
        <div className="absolute inset-y-0 right-1 flex items-center">{endAdornment}</div>
      )}
    </div>
  )
}

/** Input de palavra-passe com botão para mostrar/ocultar. */
export function PasswordInput(props) {
  const [visible, setVisible] = useState(false)
  const label = visible ? 'Ocultar palavra-passe' : 'Mostrar palavra-passe'

  return (
    <Input
      type={visible ? 'text' : 'password'}
      autoComplete="current-password"
      endAdornment={
        <button
          type="button"
          onClick={() => setVisible((v) => !v)}
          aria-label={label}
          aria-pressed={visible}
          title={label}
          className="inline-flex size-8 items-center justify-center rounded-md text-on-surface-variant hover:bg-surface-container-low hover:text-on-surface focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        >
          {visible ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
        </button>
      }
      {...props}
    />
  )
}

/** Select nativo com o mesmo aspeto do Input. */
export function Select({ className, children, ...props }) {
  return (
    <select
      className={cn(
        controlBase,
        'h-10 appearance-none bg-no-repeat px-3 pr-9',
        selectArrow,
        className,
      )}
      {...props}
    >
      {children}
    </select>
  )
}

// Seta do select em SVG inline (cor on-surface-variant)
const selectArrow =
  "bg-[url(\"data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='16' height='16' fill='none' stroke='%233f4850' stroke-width='2' stroke-linecap='round' stroke-linejoin='round' viewBox='0 0 24 24'%3E%3Cpath d='m6 9 6 6 6-6'/%3E%3C/svg%3E\")] bg-[position:right_0.75rem_center]"

/** Checkbox nativa com a cor de marca e label clicável. */
export function Checkbox({ label, className, id, ...props }) {
  const autoId = useId()
  const inputId = id ?? autoId
  return (
    <label
      htmlFor={inputId}
      className={cn(
        'inline-flex cursor-pointer items-center gap-2 text-sm text-on-surface',
        className,
      )}
    >
      <input
        id={inputId}
        type="checkbox"
        className="size-4 rounded border-outline accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary/40"
        {...props}
      />
      {label}
    </label>
  )
}
