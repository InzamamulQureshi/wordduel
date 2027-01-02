import { Code2, ExternalLink, Server, Swords, User, X } from 'lucide-react';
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
    const baseUrl = resolveServerUrl();
    fetch(`${baseUrl}/api/info`, { signal: controller.signal })
      .then((res) => (res.ok ? (res.json() as Promise<ServerInfo>) : null))
      .then((data) => {
        if (data) setServerInfo(data);
      })
      .catch(() => {
        // Ignore when offline or aborted
      });
    return () => controller.abort();
  }, [open]);

  if (!open) return null;

  return createPortal(
    <dialog
      open
      aria-modal="true"
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/65 p-4"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div
        className="wd-arcade-panel animate-fade-up max-h-[90vh] w-full max-w-md overflow-y-auto p-5"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          color: 'var(--md-on-surface)',
          border: '2px solid var(--md-outline-variant)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-10 w-10 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-on-primary-container)',
                border: '2px solid var(--md-primary)',
              }}
            >
              <Swords className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl leading-none tracking-wide uppercase">About WordDuel</h2>
                <span
                  className="rounded-md px-2 py-0.5 text-xs uppercase"
                  style={{
                    backgroundColor: 'var(--md-tertiary-container)',
                    color: 'var(--md-on-tertiary-container)',
                  }}
                >
                  v{__APP_VERSION__}
                </span>
              </div>
              <p className="mt-1 text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                Real-Time Word Chain
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-lg"
            style={{
              backgroundColor: 'var(--md-surface-container-highest)',
              color: 'var(--md-on-surface-variant)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-4 space-y-3 text-sm">
          <div
            className="rounded-lg p-3.5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="flex items-center gap-1.5 tracking-wider uppercase">
              <Server className="h-3.5 w-3.5" style={{ color: 'var(--md-primary)' }} />
              Server
            </div>
            <dl
              className="mt-2 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <dt>Status</dt>
              <dd
                className="text-right"
                style={{ color: connected ? 'var(--wd-go)' : 'var(--md-error)' }}
              >
                {connected ? 'Connected' : 'Offline'}
              </dd>
              {serverInfo && (
                <>
                  <dt>Dictionary</dt>
                  <dd className="text-right">{serverInfo.dictionarySize.toLocaleString()} words</dd>
                </>
              )}
            </dl>
          </div>

          <div
            className="rounded-lg p-3.5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="flex items-center gap-1.5 tracking-wider uppercase">
              <User className="h-3.5 w-3.5" style={{ color: 'var(--md-primary)' }} />
              Developer
            </div>
            <p className="mt-1.5" style={{ color: 'var(--md-on-surface-variant)' }}>
              Created by <span style={{ color: 'var(--md-on-surface)' }}>Inzamamul Qureshi</span>.
            </p>
            <div
              className="mt-2.5 flex items-center justify-between border-t pt-2 text-xs"
              style={{
                borderColor: 'var(--md-outline-variant)',
                color: 'var(--md-on-surface-variant)',
              }}
            >
              <span className="inline-flex items-center gap-1">
                <Code2 className="h-3.5 w-3.5" />
                MIT License • © 2026
              </span>
              <a
                href="https://github.com/InzamamulQureshi/wordduel"
                target="_blank"
                rel="noreferrer"
                className="inline-flex items-center gap-1 hover:underline"
                style={{ color: 'var(--md-primary)' }}
              >
                GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>
        </div>

        <div className="mt-4 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="wd-arcade-btn cursor-pointer px-6 py-2 text-sm tracking-wide uppercase"
            style={{
              backgroundColor: 'var(--md-primary)',
              color: 'var(--md-on-primary)',
            }}
          >
            Close
          </button>
        </div>
      </div>
    </dialog>,
    document.body,
  );
}
