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
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/75 p-4"
    >
      <div
        className="animate-fade-up w-full max-w-sm p-6"
        style={{
          backgroundColor: 'var(--md-surface-container)',
          color: 'var(--md-on-surface)',
          border: '2px solid var(--md-outline-variant)',
          boxShadow: '0 6px 0 var(--wd-shadow)',
        }}
      >
        <h2
          className="text-2xl tracking-wider uppercase"
          style={{ color: destructive ? 'var(--wd-danger)' : 'var(--md-primary)' }}
        >
          {title}
        </h2>
        <p className="mt-2 text-base" style={{ color: 'var(--md-on-surface-variant)' }}>
          {description}
        </p>
        <div className="mt-5 flex gap-3">
          <button
            type="button"
            onClick={onCancel}
            className="wd-arc-btn flex-1 cursor-pointer py-2.5 text-base uppercase"
            style={{
              backgroundColor: 'var(--md-surface-container-highest)',
              color: 'var(--md-on-surface)',
            }}
          >
            {cancelLabel}
          </button>
          <button
            type="button"
            onClick={onConfirm}
            className="wd-arc-btn flex-1 cursor-pointer py-2.5 text-base uppercase"
            style={{
              backgroundColor: destructive ? 'var(--wd-danger)' : 'var(--md-primary)',
              color: destructive ? '#ffffff' : 'var(--md-on-primary)',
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
