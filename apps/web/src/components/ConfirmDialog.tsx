import { createPortal } from 'react-dom';

interface ConfirmDialogProps {
  open: boolean;
  title: string;
  description: string;
  confirmLabel: string;
  cancelLabel?: string;
  destructive?: boolean;
  onConfirm: () => void;
  onCancel: () => void;
}

export function ConfirmDialog({
  open,
  title,
  description,
  confirmLabel,
  cancelLabel = 'Cancel',
  destructive = false,
  onConfirm,
  onCancel,
}: ConfirmDialogProps) {
  if (!open) return null;

  return createPortal(
    <dialog
      open
      aria-modal="true"
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/60 p-4 backdrop-blur-xs"
    >
      <div
        className="animate-fade-up w-full max-w-sm rounded-[28px] p-6 shadow-2xl"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          color: 'var(--md-on-surface)',
          border: '1px solid var(--md-outline-variant)',
        }}
      >
        <h2 className="text-xl font-bold tracking-tight">{title}</h2>
        <p
          className="mt-3 text-sm leading-relaxed"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-2">
          <button
            type="button"
            onClick={onCancel}
            className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-opacity hover:opacity-85"
            style={{ color: 'var(--md-primary)' }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="cursor-pointer rounded-full px-5 py-2.5 text-sm font-semibold transition-transform active:scale-95"
            style={{
              backgroundColor: destructive ? 'var(--md-error-container)' : 'var(--md-primary)',
              color: destructive ? 'var(--md-on-error-container)' : 'var(--md-on-primary)',
            }}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
