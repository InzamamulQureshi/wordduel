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
        // cancelled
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
    <div className="animate-fade-up mx-auto w-full max-w-md space-y-6 text-center">
      <div
        className="animate-arc-blink text-sm tracking-[0.28em] uppercase"
        style={{ color: 'var(--wd-hi)' }}
      >
        Waiting for opponent
        <span className="wd-dots" />
      </div>

      <div>
        <div
          className="text-xs tracking-[0.25em] uppercase"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Room Code
        </div>
        <div
          className="mt-2 select-all text-6xl leading-none tracking-[0.24em] sm:text-7xl"
          style={{
            color: 'var(--md-primary)',
            textShadow: '0 4px 0 var(--md-tertiary)',
          }}
        >
          {roomCode}
        </div>
      </div>

      <p
        className="text-sm tracking-wider uppercase"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        {mode === 'elimination' ? 'Elimination' : 'Penalty (−3)'} •{' '}
        {turnSeconds > 0 ? `${turnSeconds}s turn` : 'No timer'} •{' '}
        {gameDuration > 0 ? `${Math.round(gameDuration / 60)}m match` : 'Unlimited'}
      </p>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          onClick={() => void handleCopyCode()}
          className="wd-arc-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-base tracking-wider uppercase"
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
          className="wd-arc-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-base tracking-wider uppercase"
          style={{
            backgroundColor: 'var(--md-surface-container-highest)',
            color: 'var(--md-on-surface)',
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
        className="inline-flex cursor-pointer items-center gap-1.5 text-sm uppercase opacity-75 hover:opacity-100"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        <X className="h-4 w-4" />
        Cancel
      </button>
    </div>
  );
}
