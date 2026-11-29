import { useEffect, useId, useRef, type RefObject } from 'react'

export interface ConfirmDialogProps {
  open: boolean
  title: string
  description: string
  confirmLabel?: string
  cancelLabel?: string
  busy?: boolean
  triggerRef: RefObject<HTMLButtonElement | null>
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel = 'Confirmar',
  cancelLabel = 'Cancelar',
  busy = false,
  triggerRef,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  const dialogRef = useRef<HTMLDialogElement | null>(null)
  const cancelRef = useRef<HTMLButtonElement | null>(null)
  const confirmRef = useRef<HTMLButtonElement | null>(null)
  const headingRef = useRef<HTMLHeadingElement | null>(null)
  const titleId = useId()
  const descriptionId = useId()

  useEffect(() => {
    const dialog = dialogRef.current
    if (!open || !dialog) return
    const previous = triggerRef.current
    dialog.showModal()
    const initialFocus = cancelRef.current?.disabled ? headingRef.current : cancelRef.current
    initialFocus?.focus()
    return () => {
      dialog.close()
      if (previous?.isConnected && !previous.disabled) previous.focus()
    }
  }, [open, triggerRef])

  useEffect(() => {
    if (!open) return
    if (busy) headingRef.current?.focus()
    else if (document.activeElement === headingRef.current) cancelRef.current?.focus()
  }, [open, busy])

  if (!open) return null

  return (
    <dialog
      ref={dialogRef}
      role="alertdialog"
      aria-modal="true"
      aria-busy={busy}
      aria-labelledby={titleId}
      aria-describedby={descriptionId}
      className="cookie-modal"
      onKeyDown={(event) => {
        if (event.key !== 'Tab') return
        const first = cancelRef.current
        const last = confirmRef.current
        if (busy) {
          event.preventDefault()
          return
        }
        const from = event.shiftKey ? first : last
        const to = event.shiftKey ? last : first
        if (document.activeElement === from) {
          event.preventDefault()
          to?.focus()
        }
      }}
      onCancel={(event) => {
        event.preventDefault()
        if (!busy) onCancel()
      }}
      onClick={(event) => {
        const bounds = event.currentTarget.getBoundingClientRect()
        if (
          event.target === event.currentTarget && !busy &&
          (event.clientX < bounds.left || event.clientX >= bounds.right ||
            event.clientY < bounds.top || event.clientY >= bounds.bottom)
        ) onCancel()
      }}
    >
        <div className="cookie-modal__head">
          <h2 id={titleId} ref={headingRef} tabIndex={-1}>{title}</h2>
        </div>
        <p id={descriptionId} className="cookie-modal__lead">
          {description}
        </p>
        <div className="cookie-modal__actions">
          <button
            ref={cancelRef}
            type="button"
            className="button button--outline"
            disabled={busy}
            onClick={onCancel}
          >
            {cancelLabel}
          </button>
          <button
            ref={confirmRef}
            type="button"
            className="button button--dark"
            disabled={busy}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
    </dialog>
  )
}
