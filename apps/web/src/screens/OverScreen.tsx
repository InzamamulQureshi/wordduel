import { Home, RotateCcw, Trophy } from 'lucide-react';
import { ConfettiBurst } from '../components/ConfettiBurst';
import { WordLogPanel } from '../components/WordLogPanel';
import type { GameClientState } from '../store/gameStore';

interface OverScreenProps {
  state: GameClientState;
  onRematch: () => void;
  onMainMenu: () => void;
}

export function OverScreen({ state, onRematch, onMainMenu }: OverScreenProps) {
  const result = state.gameOverResult;
  if (!result) return null;

  const isSolo = result.isSolo;
  const soloScore = result.scores[0]?.score ?? state.players[0]?.score ?? 0;
  const myPlayer = state.players.find((p) => p.id === state.myPlayerId);
  const iWonMulti = !isSolo && !result.draw && !!result.winner && result.winner === myPlayer?.name;
  const shouldCelebrate = iWonMulti || (isSolo && state.isNewBest);

  const winnerIndex = result.winner ? state.players.findIndex((p) => p.name === result.winner) : -1;
  const winnerAccent = result.draw
    ? 'var(--wd-warn)'
    : winnerIndex === 1
      ? 'var(--md-tertiary)'
      : 'var(--md-primary)';

  return (
    <div className="animate-fade-up grid w-full grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      <ConfettiBurst active={shouldCelebrate} />

      <div
        className="wd-arcade-panel p-6 text-center sm:p-8 lg:col-span-6"
        style={{
          backgroundColor: 'var(--md-surface-container)',
          border: shouldCelebrate
            ? `2px solid ${winnerAccent}`
            : '2px solid var(--md-outline-variant)',
        }}
      >
        <span
          className="inline-flex items-center gap-1.5 rounded-md px-3 py-1 text-sm tracking-widest uppercase"
          style={{
            backgroundColor: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
            border: '1px solid var(--md-outline-variant)',
          }}
        >
          <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--wd-warn)' }} />
          {isSolo ? 'Run Over' : 'Game Over'}
        </span>

        {isSolo ? (
          <>
            <div
              className="mt-5 text-sm tracking-widest uppercase"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Score
            </div>
            <div
              className="animate-winner-pop mt-1 text-6xl leading-none"
              style={{ color: 'var(--wd-warn)' }}
            >
              {soloScore}
            </div>
          </>
        ) : (
          <>
            <div
              className="mt-5 text-sm tracking-widest uppercase"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {result.draw ? 'Result' : 'Winner'}
            </div>
            <div
              className="animate-winner-pop mt-1 break-words text-5xl leading-none uppercase sm:text-6xl"
              style={{ color: winnerAccent }}
            >
              {result.draw ? 'Tie' : (result.winner ?? 'Unknown')}
            </div>
          </>
        )}

        <p className="mt-2.5 text-base" style={{ color: 'var(--md-error)' }}>
          {result.reason}
          {isSolo ? ` (${state.wordLog.length} words)` : ''}
        </p>

        {state.isNewBest && (
          <div
            className="animate-winner-pop mt-3 inline-block rounded-md px-3 py-1 text-sm uppercase tracking-wider"
            style={{
              backgroundColor: 'color-mix(in srgb, var(--wd-warn) 18%, transparent)',
              color: 'var(--wd-warn)',
              border: '2px solid color-mix(in srgb, var(--wd-warn) 55%, transparent)',
            }}
          >
            New Best
          </div>
        )}

        <div className="mt-6 grid grid-cols-2 gap-3">
          {isSolo ? (
            <>
              <div
                className="wd-arcade-panel p-3.5"
                style={{
                  backgroundColor: 'var(--md-surface-container-highest)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                <div
                  className="text-xs uppercase tracking-wider"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  This Run
                </div>
                <div className="mt-1 text-3xl leading-none">{soloScore}</div>
              </div>
              <div
                className="wd-arcade-panel p-3.5"
                style={{
                  backgroundColor: 'var(--md-primary-container)',
                  color: 'var(--md-on-primary-container)',
                  border: '2px solid var(--md-primary)',
                }}
              >
                <div className="text-xs uppercase tracking-wider">Best</div>
                <div className="mt-1 text-3xl leading-none">{state.pbScore}</div>
              </div>
            </>
          ) : (
            result.scores.map((s, idx) => {
              const isWinner = !result.draw && s.name === result.winner;
              const accentColor = idx === 0 ? 'var(--md-primary)' : 'var(--md-tertiary)';
              return (
                <div
                  key={s.name}
                  className="wd-arcade-panel min-w-0 overflow-hidden p-3.5"
                  style={{
                    backgroundColor: isWinner
                      ? idx === 0
                        ? 'var(--md-primary-container)'
                        : 'var(--md-tertiary-container)'
                      : 'var(--md-surface-container-highest)',
                    color: isWinner
                      ? idx === 0
                        ? 'var(--md-on-primary-container)'
                        : 'var(--md-on-tertiary-container)'
                      : 'var(--md-on-surface)',
                    border: isWinner
                      ? `2px solid ${accentColor}`
                      : '2px solid var(--md-outline-variant)',
                  }}
                >
                  <div className="truncate text-sm uppercase tracking-wider">{s.name}</div>
                  <div className="mt-1 text-3xl leading-none">{s.score}</div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 flex flex-col gap-3 sm:flex-row">
          <button
            type="button"
            disabled={state.rematchStatus === 'pending' || state.rematchStatus === 'declined'}
            onClick={onRematch}
            className={`wd-arcade-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-base tracking-wide uppercase disabled:cursor-not-allowed disabled:opacity-45 ${
              state.rematchStatus === 'requested' ? 'animate-pulse-soft' : ''
            }`}
            style={{
              backgroundColor:
                state.rematchStatus === 'requested' ? 'var(--wd-warn)' : 'var(--md-primary)',
              color: state.rematchStatus === 'requested' ? '#1c1917' : 'var(--md-on-primary)',
            }}
          >
            <RotateCcw className="h-4 w-4" />
            {isSolo
              ? 'Play Again'
              : state.rematchStatus === 'requested'
                ? 'Accept!'
                : state.rematchStatus === 'pending'
                  ? 'Waiting...'
                  : 'Rematch'}
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="wd-arcade-btn inline-flex flex-1 cursor-pointer items-center justify-center gap-2 py-3 text-base tracking-wide uppercase"
            style={{
              backgroundColor: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
              border: '2px solid var(--md-outline-variant)',
            }}
          >
            <Home className="h-4 w-4" />
            Menu
          </button>
        </div>

        {state.rematchMessage && (
          <p className="mt-3 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            {state.rematchMessage}
          </p>
        )}
      </div>

      <div className="lg:col-span-6">
        <WordLogPanel title="All Words Played" entries={state.wordLog} tallOnDesktop />
      </div>
    </div>
  );
}
