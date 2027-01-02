import { Code2, ExternalLink, Info, Server, Swords, User, X } from 'lucide-react';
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
      className="fixed inset-0 z-50 m-0 flex h-full max-h-none w-full max-w-none items-center justify-center border-0 bg-black/65 p-4 backdrop-blur-xs"
      onClick={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') onClose();
      }}
    >
      <div
        className="wd-arcade-panel animate-fade-up max-h-[90vh] w-full max-w-md overflow-y-auto p-6"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          color: 'var(--md-on-surface)',
          border: '2px solid var(--md-outline-variant)',
        }}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-3">
            <div
              className="flex h-11 w-11 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-on-primary-container)',
              }}
            >
              <Swords className="h-5 w-5" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-lg font-extrabold tracking-tight">About WordDuel</h2>
                <span
                  className="rounded-full px-2 py-0.5 text-[10px] font-bold uppercase"
                  style={{
                    backgroundColor: 'var(--md-tertiary-container)',
                    color: 'var(--md-on-tertiary-container)',
                  }}
                >
                  v{__APP_VERSION__}
                </span>
              </div>
              <p className="text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                Real-Time Multiplayer Word Chain
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            aria-label="Close about dialog"
            className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-opacity hover:opacity-80"
            style={{
              backgroundColor: 'var(--md-surface-container-highest)',
              color: 'var(--md-on-surface-variant)',
            }}
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        <div className="mt-5 space-y-3 text-xs">
          {/* Build & Server Status */}
          <div
            className="rounded-2xl p-3.5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="flex items-center gap-1.5 font-bold tracking-wider uppercase">
              <Server className="h-3.5 w-3.5" style={{ color: 'var(--md-primary)' }} />
              Build & Engine
            </div>
            <dl
              className="mt-2.5 grid grid-cols-[auto_1fr] gap-x-4 gap-y-1.5"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              <dt className="font-semibold">Web Build</dt>
              <dd className="text-right font-mono-code">v{__APP_VERSION__} (Material You)</dd>
              <dt className="font-semibold">Server Status</dt>
              <dd
                className="text-right font-semibold"
                style={{ color: connected ? 'var(--md-primary)' : 'var(--md-error)' }}
              >
                {connected ? 'Connected' : 'Offline / Connecting'}
              </dd>
              {serverInfo && (
                <>
                  <dt className="font-semibold">Dictionary</dt>
                  <dd className="text-right font-mono-code">
                    {serverInfo.dictionarySize.toLocaleString()} English words
                  </dd>
                </>
              )}
              <dt className="font-semibold">Architecture</dt>
              <dd className="text-right">React 19 + Fastify 5 + Socket.IO</dd>
            </dl>
          </div>

          {/* Developer & Origin */}
          <div
            className="rounded-2xl p-3.5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="flex items-center gap-1.5 font-bold tracking-wider uppercase">
              <User className="h-3.5 w-3.5" style={{ color: 'var(--md-primary)' }} />
              Developer
            </div>
            <p className="mt-2 leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
              Created by{' '}
              <strong style={{ color: 'var(--md-on-surface)' }}>Inzamamul Qureshi</strong>. WordDuel
              started as a first-year Java CLI mini-project using{' '}
              <span className="font-mono-code">Scanner</span> and{' '}
              <span className="font-mono-code">HashSet</span>, then evolved into a real-time
              multiplayer web &amp; mobile game.
            </p>
            <div
              className="mt-2.5 flex items-center justify-between pt-2"
              style={{
                borderTop: '1px solid var(--md-outline-variant)',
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
                className="inline-flex items-center gap-1 font-semibold hover:underline"
                style={{ color: 'var(--md-primary)' }}
              >
                GitHub
                <ExternalLink className="h-3 w-3" />
              </a>
            </div>
          </div>

          {/* Tip */}
          <div
            className="flex items-start gap-2 rounded-2xl p-3"
            style={{
              backgroundColor: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
            }}
          >
            <Info className="mt-0.5 h-4 w-4 shrink-0" />
            <p className="leading-relaxed">
              This is a beta release of WordDuel 2.0 while the Android Material You app, global
              leaderboards, and AI modes are under active development.
            </p>
          </div>
        </div>

        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={onClose}
            className="wd-arcade-btn cursor-pointer rounded-xl px-6 py-2.5 text-sm font-bold"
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
