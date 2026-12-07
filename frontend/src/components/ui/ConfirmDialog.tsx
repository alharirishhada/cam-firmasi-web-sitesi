import { AlertTriangle } from 'lucide-react'
import { useI18n } from '@/hooks/useI18n'
import { Button } from './Button'
import { Modal } from './Modal'

interface ConfirmDialogProps {
  open: boolean
  title: string
  body: string
  confirmLabel?: string
  loading?: boolean
  onConfirm: () => void
  onCancel: () => void
}

export function ConfirmDialog({ open, title, body, confirmLabel, loading, onConfirm, onCancel }: ConfirmDialogProps) {
  const { t } = useI18n()
  return (
    <Modal
      open={open}
      onClose={onCancel}
      title={title}
      size="sm"
      footer={
        <>
          <Button variant="outline" size="sm" onClick={onCancel} data-autofocus>
            {t.common.cancel}
          </Button>
          <Button variant="danger" size="sm" onClick={onConfirm} loading={loading}>
            {confirmLabel ?? t.common.delete}
          </Button>
        </>
      }
    >
      <div className="flex gap-4">
        <span className="flex size-10 shrink-0 items-center justify-center bg-danger/10 text-danger">
          <AlertTriangle className="size-5" aria-hidden />
        </span>
        <p className="text-sm leading-relaxed text-stone">{body}</p>
      </div>
    </Modal>
  )
}
