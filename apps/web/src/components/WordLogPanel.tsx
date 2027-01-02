import type { WordEntry } from '@wordduel/shared';
import { useEffect, useRef, useState } from 'react';

interface WordLogPanelProps {
  title: string;
  entries: WordEntry[];
  tallOnDesktop?: boolean;
}

export function WordLogPanel({ title, entries }: WordLogPanelProps) {
  const scrollRef = useRef<HTMLDivElement>(null);
  const [selectedIdx, setSelectedIdx] = useState<number | null>(null);

  useEffect(() => {
    if (entries.length > 0 && scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [entries.length]);

  const selectedEntry = selectedIdx !== null ? (entries[selectedIdx] ?? null) : null;

  return (
    <section
      className="w-full pt-4 text-center"
      style={{ borderTop: '2px solid var(--md-outline-variant)' }}
    >
      <div
        className="mb-2.5 text-xs tracking-[0.22em] uppercase"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        {title} ({entries.length})
      </div>

      <div
        ref={scrollRef}
        className="flex max-h-36 flex-wrap items-center justify-center gap-x-5 gap-y-1.5 overflow-y-auto"
      >
        {entries.length === 0 ? (
          <span className="text-sm uppercase opacity-60">No words yet</span>
        ) : (
          entries.map((entry, idx) => {
            const isP1 = entry.playerIndex === 0;
            const selected = selectedIdx === idx;
            return (
              <button
                key={`${entry.word}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(selected ? null : idx)}
                className="animate-chip-pop cursor-pointer text-base uppercase tracking-wider transition-opacity hover:opacity-100"
                style={{
                  color: isP1 ? 'var(--md-primary)' : 'var(--md-tertiary)',
                  textDecoration: selected ? 'underline' : 'none',
                  textUnderlineOffset: '4px',
                }}
              >
                {entry.word}
                <span className="ml-1 text-sm opacity-75" style={{ color: 'var(--md-on-surface)' }}>
                  +{entry.pts}
                </span>
              </button>
            );
          })
        )}
      </div>

      {selectedEntry && (
        <div
          className="animate-fade-up mx-auto mt-3 max-w-md pt-2 text-sm"
          style={{
            borderTop: '1px solid var(--md-outline-variant)',
            color: 'var(--md-on-surface-variant)',
          }}
        >
          <span className="uppercase" style={{ color: 'var(--wd-hi)' }}>
            {selectedEntry.word} ({selectedEntry.playedBy} +{selectedEntry.pts})
          </span>
          <span className="mx-2">—</span>
          <span>{selectedEntry.definition || 'No definition found.'}</span>
        </div>
      )}
    </section>
  );
}
