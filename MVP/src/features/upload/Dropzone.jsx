import { useId, useRef, useState } from 'react'
import { CloudUpload } from 'lucide-react'
import { Button } from '@/components/ui'
import { cn } from '@/lib/cn'
import { ACCEPT_ATTRIBUTE } from '@/lib/fileValidation'

/**
 * Zona para largar ficheiros, com botão "Escolher ficheiros" para quem usa teclado ou ecrã tátil.
 * Não valida: passa os ficheiros a `onFiles` (a validação é feita por quem recebe).
 */
export function Dropzone({ onFiles, disabled = false, multiple = true, className }) {
  const inputRef = useRef(null)
  const hintId = useId()
  const [dragging, setDragging] = useState(false)

  function handleFiles(fileList) {
    const files = Array.from(fileList ?? [])
    if (files.length) onFiles(multiple ? files : files.slice(0, 1))
  }

  return (
    <div
      onDragOver={(event) => {
        event.preventDefault()
        if (!disabled) setDragging(true)
      }}
      onDragLeave={(event) => {
        if (!event.currentTarget.contains(event.relatedTarget)) setDragging(false)
      }}
      onDrop={(event) => {
        event.preventDefault()
        setDragging(false)
        if (!disabled) handleFiles(event.dataTransfer.files)
      }}
      className={cn(
        'flex flex-col items-center justify-center gap-3 rounded-xl border-2 border-dashed px-6 py-10 text-center transition',
        dragging
          ? 'border-primary bg-surface-container'
          : 'border-outline-variant bg-surface-container-low',
        disabled && 'opacity-60',
        className,
      )}
    >
      <span className="inline-flex size-12 items-center justify-center rounded-full bg-surface-container-lowest text-primary shadow-card">
        <CloudUpload className="size-5" strokeWidth={1.75} aria-hidden="true" />
      </span>
      <div className="space-y-1">
        <p className="font-display text-base font-semibold text-on-surface">
          Arraste faturas, recibos ou contratos para aqui
        </p>
        <p id={hintId} className="text-sm text-on-surface-variant">
          PDF, JPEG ou PNG até 10 MB
        </p>
      </div>
      <Button
        size="sm"
        disabled={disabled}
        aria-describedby={hintId}
        onClick={() => inputRef.current?.click()}
      >
        Escolher ficheiros
      </Button>
      <input
        ref={inputRef}
        type="file"
        accept={ACCEPT_ATTRIBUTE}
        multiple={multiple}
        className="sr-only"
        tabIndex={-1}
        aria-hidden="true"
        onChange={(event) => {
          handleFiles(event.target.files)
          event.target.value = '' // permite escolher o mesmo ficheiro outra vez
        }}
      />
    </div>
  )
}
