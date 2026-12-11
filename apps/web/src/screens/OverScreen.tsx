import { Home, RotateCcw, Sparkles, Trophy } from 'lucide-react';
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

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      <div
        className="rounded-3xl p-5 text-center sm:rounded-[28px] sm:p-6 lg:col-span-6"
        style={{
          backgroundColor: 'var(--md-surface-container)',
          border: '1px solid var(--md-outline-variant)',
        }}
      >
        <span
          className="inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-bold tracking-wider uppercase"
          style={{
            backgroundColor: 'var(--md-secondary-container)',
            color: 'var(--md-on-secondary-container)',
          }}
        >
          <Trophy className="h-3.5 w-3.5" />
          {isSolo ? 'Solo Run Over' : 'Game Over'}
        </span>

        {isSolo ? (
          <>
            <div
              className="mt-4 text-xs font-semibold uppercase"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Final Score
            </div>
            <div className="mt-1 text-4xl font-extrabold" style={{ color: 'var(--md-primary)' }}>
              {soloScore} pts
            </div>
          </>
        ) : (
          <>
            <div
              className="mt-4 text-xs font-semibold uppercase"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {result.draw ? 'Match Result' : 'Winner'}
            </div>
            <div
              className="mt-1 break-words text-2xl font-extrabold sm:text-3xl"
              style={{ color: 'var(--md-primary)' }}
            >
              {result.draw ? "It's a Tie!" : (result.winner ?? 'Unknown')}
            </div>
          </>
        )}

        <p className="mt-2 text-sm" style={{ color: 'var(--md-error)' }}>
          {result.reason}
          {isSolo ? ` (${state.wordLog.length} words chained)` : ''}
        </p>

        {state.isNewBest && (
          <div
            className="mt-4 inline-flex items-center gap-1.5 rounded-full px-4 py-1.5 text-xs font-bold"
            style={{
              backgroundColor: 'var(--md-primary-container)',
              color: 'var(--md-on-primary-container)',
            }}
          >
            <Sparkles className="h-3.5 w-3.5" />
            New Personal Best!
          </div>
        )}

        <div className="mt-5 grid grid-cols-2 gap-2.5 sm:gap-3">
          {isSolo ? (
            <>
              <div
                className="rounded-2xl p-3.5"
                style={{ backgroundColor: 'var(--md-surface-container-highest)' }}
              >
                <div
                  className="text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  This Run
                </div>
                <div className="mt-1 text-2xl font-extrabold">{soloScore}</div>
              </div>
              <div
                className="rounded-2xl p-3.5"
                style={{
                  backgroundColor: 'var(--md-primary-container)',
                  color: 'var(--md-on-primary-container)',
                }}
              >
                <div className="text-xs font-semibold">Best Record</div>
                <div className="mt-1 text-2xl font-extrabold">{state.pbScore}</div>
              </div>
            </>
          ) : (
            result.scores.map((s) => {
              const isWinner = !result.draw && s.name === result.winner;
              return (
                <div
                  key={s.name}
                  className="min-w-0 overflow-hidden rounded-2xl p-3 sm:p-3.5"
                  style={{
                    backgroundColor: isWinner
                      ? 'var(--md-primary-container)'
                      : 'var(--md-surface-container-highest)',
                    color: isWinner ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                  }}
                >
                  <div className="truncate text-xs font-semibold">{s.name}</div>
                  <div className="mt-1 text-2xl font-extrabold">{s.score}</div>
                </div>
              );
            })
          )}
        </div>

        <div className="mt-6 flex flex-col gap-2.5 sm:flex-row sm:gap-3">
          <button
            type="button"
            disabled={state.rematchStatus === 'pending' || state.rematchStatus === 'declined'}
            onClick={onRematch}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition-transform active:scale-97 disabled:cursor-not-allowed disabled:opacity-50"
            style={{
              backgroundColor: 'var(--md-primary)',
              color: 'var(--md-on-primary)',
            }}
          >
            <RotateCcw className="h-4 w-4" />
            {isSolo
              ? 'Play Again'
              : state.rematchStatus === 'requested'
                ? 'Accept Rematch'
                : state.rematchStatus === 'pending'
                  ? 'Waiting...'
                  : 'Rematch'}
          </button>

          <button
            type="button"
            onClick={onMainMenu}
            className="inline-flex flex-1 cursor-pointer items-center justify-center gap-2 rounded-full py-3.5 text-sm font-bold transition-transform active:scale-97"
            style={{
              backgroundColor: 'var(--md-secondary-container)',
              color: 'var(--md-on-secondary-container)',
            }}
          >
            <Home className="h-4 w-4" />
            Main Menu
          </button>
        </div>

        {state.rematchMessage && (
          <p className="mt-3 text-xs font-medium" style={{ color: 'var(--md-on-surface-variant)' }}>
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
