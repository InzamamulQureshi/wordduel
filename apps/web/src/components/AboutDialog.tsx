import { ExternalLink, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { createPortal } from 'react-dom';
import { resolveServerUrl } from '../hooks/useSocket';

interface AboutDialogProps {
  open: boolean;
  connected: boolean;
  onClose: () => void;
}

interface ServerInfo {
  name: string;
  version: string;
  dictionarySize: number;
}

export function AboutDialog({ open, connected, onClose }: AboutDialogProps) {
  const [serverInfo, setServerInfo] = useState<ServerInfo | null>(null);

  useEffect(() => {
    if (!open) return;
    const controller = new AbortController();
    fetch(`${resolveServerUrl()}/api/info`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ServerInfo>) : null))
      .then((data) => {
        if (data) setServerInfo(data);
      })
      .catch(() => {
        // ignore offline
      });
    return () => controller.abort();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <dialog
      open
      aria-modal="true"
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/75 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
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
        <div className="flex items-center justify-between">
          <h2 className="text-2xl tracking-widest uppercase" style={{ color: 'var(--md-primary)' }}>
            About WordDuel
          </h2>
          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="cursor-pointer p-1 opacity-75 hover:opacity-100"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <div
          className="mt-4 space-y-2 border-t border-b py-4 text-base"
          style={{ borderColor: 'var(--md-outline-variant)' }}
        >
          <div className="flex justify-between">
            <span style={{ color: 'var(--md-on-surface-variant)' }}>Server</span>
            <span style={{ color: connected ? 'var(--wd-go)' : 'var(--wd-danger)' }}>
              {connected ? 'CONNECTED' : 'OFFLINE'}
            </span>
          </div>
          {serverInfo && (
            <div className="flex justify-between">
              <span style={{ color: 'var(--md-on-surface-variant)' }}>Dictionary</span>
              <span>{serverInfo.dictionarySize.toLocaleString()} words</span>
            </div>
          )}
          <div className="flex justify-between">
            <span style={{ color: 'var(--md-on-surface-variant)' }}>Developer</span>
            <span>Inzamamul Qureshi</span>
          </div>
          <div className="flex items-center justify-between">
            <span style={{ color: 'var(--md-on-surface-variant)' }}>MIT © 2026</span>
            <a
              href="https://github.com/InzamamulQureshi/wordduel"
              target="_blank"
              rel="noreferrer"
              className="inline-flex items-center gap-1 hover:underline"
              style={{ color: 'var(--md-primary)' }}
            >
              GitHub
              <ExternalLink className="h-3.5 w-3.5" />
            </a>
          </div>
        </div>

        <button
          type="button"
          onClick={onClose}
          className="wd-arc-btn mt-5 w-full cursor-pointer py-2.5 text-base tracking-widest uppercase"
          style={{
            backgroundColor: 'var(--md-primary)',
            color: 'var(--md-on-primary)',
          }}
        >
          Close
        </button>
      </div>
    </dialog>,
    document.body,
  );
}
