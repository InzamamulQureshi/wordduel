import { Check, Copy, Share2, X } from 'lucide-react';
import { useState } from 'react';

interface WaitingScreenProps {
  roomCode: string;
  mode: string;
  turnSeconds: number;
  gameDuration: number;
  onCancel: () => void;
}

export function WaitingScreen({
  roomCode,
  mode,
  turnSeconds,
  gameDuration,
  onCancel,
}: WaitingScreenProps) {
  const [copied, setCopied] = useState(false);

  const shareUrl = `${window.location.origin}/?room=${roomCode}`;

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(roomCode);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // clipboard blocked
    }
  };

  const handleShareInvite = async () => {
    if (navigator.share) {
      try {
        await navigator.share({
          title: 'Join my WordDuel match',
          text: `Join my WordDuel room: ${roomCode}`,
          url: shareUrl,
        });
        return;
      } catch {
        // user cancelled or unsupported
      }
    }
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } catch {
      // ignore
    }
  };

  return (
    <div className="animate-fade-up mx-auto w-full max-w-lg">
      <div
        className="wd-arcade-panel p-6 text-center sm:p-8"
        style={{
          backgroundColor: 'var(--md-surface-container)',
          border: '2px solid var(--md-outline-variant)',
        }}
      >
        <span
          className="inline-flex items-center gap-2 rounded-md px-3 py-1 text-sm tracking-wider uppercase"
          style={{
            backgroundColor: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
            border: '1px solid var(--md-outline-variant)',
          }}
        >
          <span
            className="animate-arcade-blink h-2 w-2 rounded-xs"
            style={{ backgroundColor: 'var(--wd-warn)' }}
          />
          <span>
            Waiting for opponent
            <span className="wd-dots" />
          </span>
        </span>

        <p
          className="mt-6 text-sm tracking-widest uppercase"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Room Code
        </p>

        <div
          className="wd-arcade-panel mx-auto mt-2 inline-block px-7 py-3 text-5xl tracking-[0.22em] select-all sm:text-6xl"
          style={{
            color: 'var(--wd-warn)',
            backgroundColor: 'var(--md-surface-container-highest)',
            border: '2px solid var(--md-primary)',
          }}
        >
          {roomCode}
        </div>

        <p className="mt-4 text-base" style={{ color: 'var(--md-on-surface-variant)' }}>
          {mode === 'elimination' ? 'Elimination' : 'Penalty (−3 pts)'} •{' '}
          {turnSeconds > 0 ? `${turnSeconds}s turn` : 'No timer'} •{' '}
          {gameDuration > 0 ? `${Math.round(gameDuration / 60)}m match` : 'Unlimited'}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => void handleCopyCode()}
            className="wd-arcade-btn inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-base tracking-wide uppercase"
            style={{
              backgroundColor: 'var(--md-primary)',
              color: 'var(--md-on-primary)',
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied' : 'Copy Code'}
          </button>

          <button
            type="button"
            onClick={() => void handleShareInvite()}
            className="wd-arcade-btn inline-flex cursor-pointer items-center gap-2 px-5 py-2.5 text-base tracking-wide uppercase"
            style={{
              backgroundColor: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
              border: '2px solid var(--md-outline-variant)',
            }}
          >
            <Share2 className="h-4 w-4" />
            Share Link
          </button>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-6 inline-flex cursor-pointer items-center gap-1.5 px-3 py-1.5 text-sm uppercase opacity-75 hover:opacity-100"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          <X className="h-4 w-4" />
          Cancel
        </button>
      </div>
    </div>
  );
}
