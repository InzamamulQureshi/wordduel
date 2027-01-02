interface RulesPanelProps {
  onBack: () => void;
}

const SCORING_TIERS = [
  { len: '2–4 letters', pts: '1 pt' },
  { len: '5 letters', pts: '3 pts (+1)' },
  { len: '6 letters', pts: '4 pts (+1)' },
  { len: '7+ letters', pts: '(len − 3) + 3' },
];

export function RulesPanel({ onBack }: RulesPanelProps) {
  return (
    <div className="animate-fade-up mx-auto w-full max-w-lg space-y-6">
      <h2
        className="text-center text-3xl tracking-[0.16em] uppercase sm:text-4xl"
        style={{
          color: 'var(--md-primary)',
          textShadow: '0 3px 0 var(--md-tertiary)',
        }}
      >
        How to Play
      </h2>

      <div className="space-y-5 text-base leading-snug">
        <section>
          <h3 className="tracking-widest uppercase" style={{ color: 'var(--wd-hi)' }}>
            1. Word Chain
          </h3>
          <p className="mt-1" style={{ color: 'var(--md-on-surface)' }}>
            Open with any real English word (2+ letters, A–Z only). Every next word must start with
            the previous word&apos;s last letter.
          </p>
          <p className="mt-1 text-lg" style={{ color: 'var(--md-primary)' }}>
            tiger -&gt; rabbit -&gt; thorn -&gt; night
          </p>
          <p className="mt-0.5 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            No repeated words within the same match.
          </p>
        </section>

        <section className="pt-4" style={{ borderTop: '2px solid var(--md-outline-variant)' }}>
          <h3 className="tracking-widest uppercase" style={{ color: 'var(--wd-hi)' }}>
            2. Modes &amp; Mistakes
          </h3>
          <p className="mt-1" style={{ color: 'var(--md-on-surface-variant)' }}>
            Wrong start letter, repeat word, unknown word, or timeout counts as a mistake.
          </p>
          <p className="mt-1.5">
            <span style={{ color: 'var(--md-tertiary)' }}>ELIMINATION:</span> 1 mistake ends the
            match immediately.
          </p>
          <p>
            <span style={{ color: 'var(--wd-go)' }}>PENALTY:</span> −3 pts (min 0) and passes the
            turn.
          </p>
          <p className="mt-1 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            Match clock: highest score when time ends wins (ties draw).
          </p>
        </section>

        <section className="pt-4" style={{ borderTop: '2px solid var(--md-outline-variant)' }}>
          <h3 className="mb-2 tracking-widest uppercase" style={{ color: 'var(--wd-hi)' }}>
            3. Scoring
          </h3>
          <div className="space-y-1.5">
            {SCORING_TIERS.map((tier) => (
              <div
                key={tier.len}
                className="flex items-center justify-between pb-1.5 uppercase"
                style={{ borderBottom: '1px solid var(--md-outline-variant)' }}
              >
                <span>{tier.len}</span>
                <span style={{ color: 'var(--wd-go)' }}>{tier.pts}</span>
              </div>
            ))}
          </div>
        </section>

        <section className="pt-4" style={{ borderTop: '2px solid var(--md-outline-variant)' }}>
          <h3 className="tracking-widest uppercase" style={{ color: 'var(--wd-hi)' }}>
            4. Match Controls
          </h3>
          <p className="mt-1 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            Mutual end game settles by current score • Rematch stays inside the same room • Seat
            held for 25s if your connection drops briefly.
          </p>
        </section>
      </div>

      <button
        type="button"
        onClick={onBack}
        className="wd-arc-btn w-full cursor-pointer py-3 text-base tracking-[0.16em] uppercase"
        style={{
          backgroundColor: 'var(--md-primary)',
          color: 'var(--md-on-primary)',
        }}
      >
        Back to Menu
      </button>
    </div>
  );
}
