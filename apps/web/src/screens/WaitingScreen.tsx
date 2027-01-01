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
          title: 'Join my WordDuel match!',
          text: `Join my WordDuel room with code ${roomCode}`,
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
    <div className="animate-fade-up mx-auto max-w-lg space-y-4">
      <div
        className="rounded-[28px] p-6 text-center shadow-sm"
        style={{
          backgroundColor: 'var(--md-surface-container)',
          border: '1px solid var(--md-outline-variant)',
        }}
      >
        <span
          className="inline-flex items-center gap-2 rounded-full px-3.5 py-1 text-xs font-semibold tracking-wider uppercase"
          style={{
            backgroundColor: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
          }}
        >
          <span className="h-2 w-2 animate-pulse rounded-full bg-current" />
          <span>
            Waiting for opponent
            <span className="wd-dots" />
          </span>
        </span>

        <p
          className="mt-5 text-xs font-semibold tracking-widest uppercase"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Room Code
        </p>

        <div
          className="font-mono-code mx-auto mt-2.5 inline-block rounded-2xl px-6 py-3 text-3xl font-bold tracking-[0.2em] select-all sm:text-5xl sm:tracking-[0.28em]"
          style={{
            color: 'var(--md-primary)',
            backgroundColor: 'var(--md-surface-container-highest)',
            border: '1px solid var(--md-outline-variant)',
            boxShadow: '0 0 24px -6px color-mix(in srgb, var(--md-primary) 38%, transparent)',
          }}
        >
          {roomCode}
        </div>

        <p className="mt-3 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
          {mode === 'elimination' ? 'Elimination' : 'Penalty (-3 pts)'} •{' '}
          {turnSeconds > 0 ? `${turnSeconds}s turn` : 'No turn timer'} •{' '}
          {gameDuration > 0 ? `${Math.round(gameDuration / 60)}m match` : 'Unlimited'}
        </p>

        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <button
            type="button"
            onClick={() => void handleCopyCode()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--md-primary)',
              color: 'var(--md-on-primary)',
            }}
          >
            {copied ? <Check className="h-4 w-4" /> : <Copy className="h-4 w-4" />}
            {copied ? 'Copied!' : 'Copy Code'}
          </button>

          <button
            type="button"
            onClick={() => void handleShareInvite()}
            className="inline-flex cursor-pointer items-center gap-2 rounded-full px-5 py-3 text-sm font-semibold transition-transform active:scale-95"
            style={{
              backgroundColor: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
            }}
          >
            <Share2 className="h-4 w-4" />
            Share Link
          </button>
        </div>

        <button
          type="button"
          onClick={onCancel}
          className="mt-6 inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-80"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          <X className="h-3.5 w-3.5" />
          Cancel & Return to Lobby
        </button>
      </div>
    </div>
  );
}
