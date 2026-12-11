import type { WordEntry } from '@wordduel/shared';
import { useEffect, useRef } from 'react';

interface WordLogPanelProps {
  title: string;
  entries: WordEntry[];
  tallOnDesktop?: boolean;
}

export function WordLogPanel({ title, entries, tallOnDesktop = false }: WordLogPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (entries.length > 0 && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries.length]);

  return (
    <section
      className="rounded-3xl p-4"
      style={{
        backgroundColor: 'var(--md-surface-container)',
        border: '1px solid var(--md-outline-variant)',
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className="text-xs font-bold tracking-wider uppercase"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {title}
        </span>
        <span
          className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
          style={{
            backgroundColor: 'var(--md-surface-container-highest)',
            color: 'var(--md-on-surface-variant)',
          }}
        >
          {entries.length}
        </span>
      </div>

      <div
        ref={scrollRef}
        className={`flex flex-wrap gap-2 overflow-y-auto pr-1 ${tallOnDesktop ? 'max-h-40 lg:max-h-[420px]' : 'max-h-36'}`}
      >
        {entries.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            No words played yet...
          </p>
        ) : (
          entries.map((entry, idx) => {
            const isP1 = entry.playerIndex === 0;
            return (
              <span
                key={`${entry.word}-${idx}`}
                title={entry.definition || `${entry.playedBy} (+${entry.pts})`}
                className="animate-chip-pop inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-medium"
                style={{
                  backgroundColor: isP1
                    ? 'var(--md-primary-container)'
                    : 'var(--md-tertiary-container)',
                  color: isP1
                    ? 'var(--md-on-primary-container)'
                    : 'var(--md-on-tertiary-container)',
                }}
              >
                <span>{entry.word}</span>
                <span className="text-xs opacity-75">+{entry.pts}</span>
              </span>
            );
          })
        )}
      </div>
    </section>
  );
}
