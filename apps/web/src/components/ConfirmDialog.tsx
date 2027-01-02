import { useEffect } from 'react';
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
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onCancel();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onCancel]);

  if (!open) return null;

  return createPortal(
    <dialog
      open
      aria-modal="true"
      onClick={(e) => {
        if (e.target === e.currentTarget) onCancel();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onCancel();
      }}
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/65 p-4 backdrop-blur-xs"
    >
      <div
        className="wd-arcade-panel animate-fade-up w-full max-w-sm p-6"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          color: 'var(--md-on-surface)',
          border: '2px solid var(--md-outline-variant)',
        }}
      >
        <h2 className="text-xl font-bold tracking-wide uppercase">{title}</h2>
        <p
          className="mt-3 text-sm leading-relaxed"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {description}
        </p>
        <div className="mt-6 flex justify-end gap-2.5">
          <button
            type="button"
            onClick={onCancel}
            className="wd-arcade-btn cursor-pointer rounded-xl px-4 py-2 text-sm font-bold"
            style={{
              backgroundColor: 'var(--md-surface-container-highest)',
              color: 'var(--md-on-surface)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="wd-arcade-btn cursor-pointer rounded-xl px-5 py-2 text-sm font-bold"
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
