import type { WordEntry } from '@wordduel/shared';
import { useEffect, useRef, useState } from 'react';

interface WordLogPanelProps {
  title: string;
  entries: WordEntry[];
  tallOnDesktop?: boolean;
}

export function WordLogPanel({ title, entries, tallOnDesktop = false }: WordLogPanelProps) {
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
      className="wd-arcade-panel p-4"
      style={{
        backgroundColor: 'var(--md-surface-container)',
        border: '2px solid var(--md-outline-variant)',
      }}
    >
      <div className="mb-3 flex items-center justify-between">
        <span
          className="text-xs font-bold tracking-widest uppercase"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          {title}
        </span>
        <span
          className="font-mono-code rounded-lg px-2.5 py-0.5 text-xs font-bold"
          style={{
            backgroundColor: 'var(--md-surface-container-highest)',
            color: 'var(--wd-warn)',
            border: '1px solid var(--md-outline-variant)',
          }}
        >
          {entries.length}
        </span>
      </div>

      <div
        ref={scrollRef}
        className={`flex flex-wrap gap-2 overflow-y-auto pr-1 ${
          tallOnDesktop ? 'max-h-44 lg:max-h-[calc(100vh-300px)] lg:min-h-[220px]' : 'max-h-40'
        }`}
      >
        {entries.length === 0 ? (
          <p className="text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            No words played yet...
          </p>
        ) : (
          entries.map((entry, idx) => {
            const isP1 = entry.playerIndex === 0;
            const selected = selectedIdx === idx;
            return (
              <button
                key={`${entry.word}-${idx}`}
                type="button"
                onClick={() => setSelectedIdx(selected ? null : idx)}
                title={entry.definition || `${entry.playedBy} (+${entry.pts})`}
                className="animate-chip-pop inline-flex cursor-pointer items-center gap-1.5 rounded-lg px-3 py-1 text-sm font-semibold transition-transform active:scale-95"
                style={{
                  backgroundColor: isP1
                    ? 'var(--md-primary-container)'
                    : 'var(--md-tertiary-container)',
                  color: isP1
                    ? 'var(--md-on-primary-container)'
                    : 'var(--md-on-tertiary-container)',
                  border: selected
                    ? `2px solid ${isP1 ? 'var(--md-primary)' : 'var(--md-tertiary)'}`
                    : '1px solid transparent',
                }}
              >
                <span>{entry.word}</span>
                <span className="font-mono-code text-xs opacity-80">+{entry.pts}</span>
              </button>
            );
          })
        )}
      </div>

      {selectedEntry && (
        <div
          className="animate-fade-up mt-3 rounded-xl p-3 text-xs"
          style={{
            backgroundColor: 'var(--md-surface-container-highest)',
            border: '1px solid var(--md-outline-variant)',
          }}
        >
          <div className="font-bold uppercase" style={{ color: 'var(--md-primary)' }}>
            {selectedEntry.word} • {selectedEntry.playedBy} (+{selectedEntry.pts} pts)
          </div>
          <p className="mt-1 leading-relaxed" style={{ color: 'var(--md-on-surface-variant)' }}>
            {selectedEntry.definition || 'Tap any word chip to inspect its meaning.'}
          </p>
        </div>
      )}
    </section>
  );
}
