import { ConfettiBurst } from '../components/ConfettiBurst';
import { WordLogPanel } from '../components/WordLogPanel';
import type { GameClientState } from '../store/gameStore';

interface OverScreenProps {
  state: GameClientState;
  onRematch: () => void;
  onMainMenu: () => void;
}

function padScore(n: number): string {
  return String(Math.max(0, n)).padStart(5, '0');
}

export function OverScreen({ state, onRematch, onMainMenu }: OverScreenProps) {
  const result = state.gameOverResult;
  if (!result) return null;

  const isSolo = result.isSolo;
  const soloScore = result.scores[0]?.score ?? state.players[0]?.score ?? 0;
  const myPlayer = state.players.find((p) => p.id === state.myPlayerId);
  const iWonMulti = !isSolo && !result.draw && !!result.winner && result.winner === myPlayer?.name;
  const shouldCelebrate = iWonMulti || (isSolo && state.isNewBest);

  return (
    <div className="animate-fade-up mx-auto w-full max-w-lg space-y-6 text-center">
      <ConfettiBurst active={shouldCelebrate} />

      <div
        className="animate-arc-blink text-sm tracking-[0.35em] uppercase"
        style={{ color: 'var(--md-tertiary)' }}
      >
        {isSolo ? 'Run Over' : 'Game Over'}
      </div>

      <div>
        <div
          className="animate-winner-pop break-words text-5xl leading-none tracking-[0.12em] uppercase sm:text-6xl"
          style={{
            color: 'var(--wd-hi)',
            textShadow: '0 4px 0 var(--md-tertiary)',
          }}
        >
          {isSolo
            ? `Score ${padScore(soloScore)}`
            : result.draw
              ? 'Draw Game'
              : `${result.winner ?? 'Unknown'} Wins`}
        </div>

        <p className="mt-2.5 text-base uppercase" style={{ color: 'var(--md-tertiary)' }}>
          {result.reason}
          {isSolo ? ` • ${state.wordLog.length} words` : ''}
        </p>

        {state.isNewBest && (
          <div
            className="animate-winner-pop mt-2 text-base tracking-[0.2em] uppercase"
            style={{ color: 'var(--wd-go)' }}
          >
            ★ New Hi-Score! ★
          </div>
        )}
      </div>

      {/* Clean horizontal score summary */}
      <div
        className="flex flex-wrap items-center justify-center gap-8 border-t border-b py-4 text-lg uppercase"
        style={{ borderColor: 'var(--md-outline-variant)' }}
      >
        {isSolo ? (
          <>
            <span>
              <span style={{ color: 'var(--md-on-surface-variant)' }}>Run </span>
              <span style={{ color: 'var(--md-primary)' }}>{padScore(soloScore)}</span>
            </span>
            <span>
              <span style={{ color: 'var(--md-on-surface-variant)' }}>Best </span>
              <span style={{ color: 'var(--wd-hi)' }}>{padScore(state.pbScore)}</span>
            </span>
          </>
        ) : (
          result.scores.map((s, idx) => (
            <span key={s.name}>
              <span
                style={{
                  color: idx === 0 ? 'var(--md-primary)' : 'var(--md-tertiary)',
                }}
              >
                {s.name}{' '}
              </span>
              <span>{padScore(s.score)}</span>
            </span>
          ))
        )}
      </div>

      <div className="flex flex-col gap-3 sm:flex-row">
        <button
          type="button"
          disabled={state.rematchStatus === 'pending' || state.rematchStatus === 'declined'}
          onClick={onRematch}
          className={`wd-arc-btn flex-1 cursor-pointer py-3 text-lg tracking-[0.16em] uppercase disabled:cursor-not-allowed disabled:opacity-45 ${
            state.rematchStatus === 'requested' ? 'animate-pulse-soft' : ''
          }`}
          style={{
            backgroundColor:
              state.rematchStatus === 'requested' ? 'var(--wd-warn)' : 'var(--md-primary)',
            color: state.rematchStatus === 'requested' ? '#1a1102' : 'var(--md-on-primary)',
          }}
        >
          {isSolo
            ? 'Play Again'
            : state.rematchStatus === 'requested'
              ? 'Accept Rematch!'
              : state.rematchStatus === 'pending'
                ? 'Waiting...'
                : 'Rematch'}
        </button>

        <button
          type="button"
          onClick={onMainMenu}
          className="wd-arc-btn flex-1 cursor-pointer py-3 text-lg tracking-[0.16em] uppercase"
          style={{
            backgroundColor: 'var(--md-surface-container-highest)',
            color: 'var(--md-on-surface)',
            border: '2px solid var(--md-outline-variant)',
          }}
        >
          Title
        </button>
      </div>

      {state.rematchMessage && (
        <p className="text-sm uppercase" style={{ color: 'var(--md-on-surface-variant)' }}>
          {state.rematchMessage}
        </p>
      )}

      <WordLogPanel title="All Words Played" entries={state.wordLog} />
    </div>
  );
}
