import { Clock, Flag, Send } from 'lucide-react';
import { useEffect, useRef, useState } from 'react';
import { ConfirmDialog } from '../components/ConfirmDialog';
import { WordLogPanel } from '../components/WordLogPanel';
import type { GameClientState } from '../store/gameStore';

interface GameScreenProps {
  state: GameClientState;
  onSubmitWord: (word: string) => void;
  onGiveUp: () => void;
  onRequestEndGame: () => void;
  onAcceptEndGame: () => void;
  onDeclineEndGame: () => void;
  onClearPenaltyFlash: () => void;
  onLowTimeTick: () => void;
}

export function GameScreen({
  state,
  onSubmitWord,
  onGiveUp,
  onRequestEndGame,
  onAcceptEndGame,
  onDeclineEndGame,
  onClearPenaltyFlash,
  onLowTimeTick,
}: GameScreenProps) {
  const [word, setWord] = useState('');
  const [now, setNow] = useState(() => Date.now());
  const [confirmGiveUp, setConfirmGiveUp] = useState(false);
  const [shaking, setShaking] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastTickSecRef = useRef<number | null>(null);

  const isMyTurn = state.isSolo || state.currentPlayer === state.myPlayerId;

  // High-frequency tick for smooth progress bars synced to server timestamps
  useEffect(() => {
    if (!state.turnEndsAt && !state.gameEndsAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [state.turnEndsAt, state.gameEndsAt]);

  // Focus input when turn activates or solo round advances
  useEffect(() => {
    void state.round;
    if (isMyTurn) {
      inputRef.current?.focus();
    }
  }, [isMyTurn, state.round]);

  // Trigger shake on wordError
  useEffect(() => {
    if (!state.wordError) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 360);
    return () => window.clearTimeout(id);
  }, [state.wordError]);

  // Auto-hide penalty flash
  useEffect(() => {
    if (!state.penaltyFlash) return;
    const id = window.setTimeout(onClearPenaltyFlash, 3000);
    return () => window.clearTimeout(id);
  }, [state.penaltyFlash, onClearPenaltyFlash]);

  const turnRemainingMs = state.turnEndsAt ? Math.max(0, state.turnEndsAt - now) : 0;
  const turnRemainingSec = Math.ceil(turnRemainingMs / 1000);
  const turnPct =
    state.turnSeconds > 0 && state.turnEndsAt
      ? Math.min(100, Math.max(0, (turnRemainingMs / (state.turnSeconds * 1000)) * 100))
      : 100;

  // Subtle tick sound in last 5 seconds of your turn
  useEffect(() => {
    if (!isMyTurn || state.turnSeconds <= 0 || !state.turnEndsAt) return;
    if (
      turnRemainingSec <= 5 &&
      turnRemainingSec >= 1 &&
      lastTickSecRef.current !== turnRemainingSec
    ) {
      lastTickSecRef.current = turnRemainingSec;
      onLowTimeTick();
    }
  }, [isMyTurn, state.turnSeconds, state.turnEndsAt, turnRemainingSec, onLowTimeTick]);

  const gameRemainingSec = state.gameEndsAt
    ? Math.max(0, Math.ceil((state.gameEndsAt - now) / 1000))
    : 0;
  const gamePct =
    state.gameDuration > 0 && state.gameEndsAt
      ? Math.min(100, Math.max(0, ((state.gameEndsAt - now) / (state.gameDuration * 1000)) * 100))
      : 100;
  const gameMins = Math.floor(gameRemainingSec / 60);
  const gameSecs = gameRemainingSec % 60;

  const isLowTurn = state.turnSeconds > 0 && turnRemainingSec <= 5;
  const activePlayer = state.players.find((p) => p.id === state.currentPlayer);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMyTurn) return;
    const trimmed = word.trim().toLowerCase();
    if (!trimmed) {
      setConfirmGiveUp(true);
      return;
    }
    onSubmitWord(trimmed);
    setWord('');
  };

  return (
    <div className="animate-fade-up grid grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start">
      <div className="space-y-3.5 lg:col-span-7">
        {/* Match Clock */}
        {!state.isSolo && state.gameEndsAt && (
          <div
            className="rounded-2xl px-4 py-2.5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="mb-1.5 flex items-center justify-between text-xs font-semibold">
              <span
                className="inline-flex items-center gap-1.5"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                <Clock className="h-3.5 w-3.5" />
                Match Time Left
              </span>
              <span className="font-mono-code font-bold" style={{ color: 'var(--md-primary)' }}>
                {gameMins}:{gameSecs.toString().padStart(2, '0')}
              </span>
            </div>
            <div
              className="h-1.5 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--md-surface-container-highest)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{ width: `${gamePct}%`, backgroundColor: 'var(--md-primary)' }}
              />
            </div>
          </div>
        )}

        {/* Turn Timer */}
        {state.turnSeconds > 0 && (
          <div
            className="rounded-2xl px-4 py-3"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="mb-1.5 flex items-baseline justify-between">
              <span
                className="text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Turn Timer
              </span>
              <span
                className={`font-mono-code text-lg font-extrabold ${isLowTurn ? 'animate-pulse' : ''}`}
                style={{ color: isLowTurn ? 'var(--md-error)' : 'var(--md-primary)' }}
              >
                {turnRemainingSec}s
              </span>
            </div>
            <div
              className="h-2 w-full overflow-hidden rounded-full"
              style={{ backgroundColor: 'var(--md-surface-container-highest)' }}
            >
              <div
                className="h-full rounded-full transition-all duration-100"
                style={{
                  width: `${turnPct}%`,
                  backgroundColor: isLowTurn ? 'var(--md-error)' : 'var(--md-primary)',
                }}
              />
            </div>
          </div>
        )}

        {/* Scoreboard */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2 sm:gap-2.5">
          {state.isSolo ? (
            <>
              <div
                className="min-w-0 overflow-hidden rounded-2xl p-2.5 text-center sm:rounded-3xl sm:p-3.5"
                style={{
                  backgroundColor: 'var(--md-primary-container)',
                  color: 'var(--md-on-primary-container)',
                  border: '2px solid var(--md-primary)',
                }}
              >
                <div className="truncate text-xs font-bold">
                  {state.players[0]?.name ?? 'Player'}
                </div>
                <div className="mt-1 text-2xl font-extrabold sm:text-3xl">
                  {state.players[0]?.score ?? 0}
                </div>
              </div>
              <div className="px-1 text-center">
                <div
                  className="text-lg font-extrabold sm:text-xl"
                  style={{ color: 'var(--md-primary)' }}
                >
                  {state.round}
                </div>
                <div
                  className="text-[10px] font-bold tracking-widest uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Chain
                </div>
              </div>
              <div
                className="min-w-0 overflow-hidden rounded-2xl p-2.5 text-center sm:rounded-3xl sm:p-3.5"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  color: 'var(--md-on-surface)',
                  border: '1px solid var(--md-outline-variant)',
                }}
              >
                <div
                  className="text-xs font-bold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Best
                </div>
                <div className="mt-1 text-2xl font-extrabold sm:text-3xl">{state.pbScore}</div>
              </div>
            </>
          ) : (
            <>
              {state.players.slice(0, 2).map((player, idx) => {
                const isActive = state.currentPlayer === player.id;
                const isMe = player.id === state.myPlayerId;
                const activeBg =
                  idx === 0 ? 'var(--md-primary-container)' : 'var(--md-tertiary-container)';
                const activeText =
                  idx === 0 ? 'var(--md-on-primary-container)' : 'var(--md-on-tertiary-container)';
                const activeBorder = idx === 0 ? 'var(--md-primary)' : 'var(--md-tertiary)';

                return (
                  <div key={player.id} className="contents">
                    {idx === 1 && (
                      <div className="px-1 text-center">
                        <div
                          className="text-lg font-extrabold sm:text-xl"
                          style={{ color: 'var(--md-primary)' }}
                        >
                          {state.round}
                        </div>
                        <div
                          className="text-[10px] font-bold tracking-widest uppercase"
                          style={{ color: 'var(--md-on-surface-variant)' }}
                        >
                          Rnd
                        </div>
                      </div>
                    )}
                    <div
                      className="min-w-0 overflow-hidden rounded-2xl p-2.5 text-center transition-all sm:rounded-3xl sm:p-3.5"
                      style={{
                        backgroundColor: isActive ? activeBg : 'var(--md-surface-container)',
                        color: isActive ? activeText : 'var(--md-on-surface)',
                        border: isActive
                          ? `2px solid ${activeBorder}`
                          : '1px solid var(--md-outline-variant)',
                      }}
                    >
                      <div className="truncate text-xs font-bold">
                        {player.name}
                        {isMe ? ' (You)' : ''}
                      </div>
                      <div className="mt-1 text-2xl font-extrabold sm:text-3xl">{player.score}</div>
                    </div>
                  </div>
                );
              })}
            </>
          )}
        </div>

        {/* Opponent Connection Warning */}
        {state.opponentConnectionNotice && (
          <div
            className="rounded-2xl px-4 py-2.5 text-center text-xs font-semibold"
            style={{
              backgroundColor: 'var(--md-tertiary-container)',
              color: 'var(--md-on-tertiary-container)',
            }}
          >
            {state.opponentConnectionNotice}
          </div>
        )}

        {/* Last Word Card */}
        <div
          className="rounded-3xl p-4"
          style={{
            backgroundColor: 'var(--md-surface-container-low)',
            border: '1px solid var(--md-outline-variant)',
          }}
        >
          {state.lastWord ? (
            <div className="flex items-center justify-between gap-3">
              <div className="min-w-0 flex-1">
                <div
                  className="text-[11px] font-bold tracking-wider uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Last Word
                </div>
                <div className="mt-0.5 text-xl font-extrabold tracking-wide uppercase [overflow-wrap:anywhere] sm:text-2xl">
                  {state.lastWord}
                </div>
                {state.lastDefinition && (
                  <p
                    className="mt-1 line-clamp-2 text-xs leading-relaxed"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    {state.lastDefinition}
                  </p>
                )}
              </div>
              <div
                className="flex h-14 w-14 shrink-0 flex-col items-center justify-center rounded-2xl sm:h-16 sm:w-16"
                style={{
                  backgroundColor: 'var(--md-primary-container)',
                  color: 'var(--md-on-primary-container)',
                }}
              >
                <span className="text-[10px] font-bold uppercase opacity-80">Start</span>
                <span className="text-xl font-extrabold uppercase sm:text-2xl">
                  {state.expectedStart}
                </span>
              </div>
            </div>
          ) : (
            <div
              className="text-center text-sm font-medium"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              First word — enter any real English word!
            </div>
          )}
        </div>

        {/* Input Panel */}
        <form
          onSubmit={handleSubmit}
          className="space-y-3 rounded-3xl p-4 sm:rounded-[28px] sm:p-5"
          style={{
            backgroundColor: 'var(--md-surface-container)',
            border: isMyTurn
              ? '2px solid var(--md-primary)'
              : '1px solid var(--md-outline-variant)',
          }}
        >
          <div className="flex items-center justify-between gap-2">
            <span
              className="rounded-full px-3 py-1 text-xs font-bold"
              style={{
                backgroundColor: isMyTurn
                  ? 'var(--md-primary)'
                  : 'var(--md-surface-container-highest)',
                color: isMyTurn ? 'var(--md-on-primary)' : 'var(--md-on-surface-variant)',
              }}
            >
              {state.isSolo
                ? `Word #${state.round}`
                : isMyTurn
                  ? 'Your Turn'
                  : `Waiting for ${activePlayer?.name ?? 'opponent'}...`}
            </span>

            <span
              className="rounded-full px-2.5 py-0.5 text-[11px] font-semibold uppercase"
              style={{
                backgroundColor:
                  state.mode === 'elimination'
                    ? 'var(--md-error-container)'
                    : 'var(--md-secondary-container)',
                color:
                  state.mode === 'elimination'
                    ? 'var(--md-on-error-container)'
                    : 'var(--md-on-secondary-container)',
              }}
            >
              {state.mode}
            </span>
          </div>

          {state.penaltyFlash && (
            <div
              className="rounded-2xl px-3.5 py-2 text-center text-xs font-bold"
              style={{
                backgroundColor: 'var(--md-error-container)',
                color: 'var(--md-on-error-container)',
              }}
            >
              {state.penaltyFlash}
            </div>
          )}

          <div className={`flex gap-2 ${shaking ? 'animate-shake' : ''}`}>
            <input
              ref={inputRef}
              type="text"
              value={word}
              onChange={(e) => setWord(e.target.value)}
              disabled={!isMyTurn}
              maxLength={30}
              placeholder={
                state.expectedStart
                  ? `Starts with "${state.expectedStart.toUpperCase()}"...`
                  : 'Type a word...'
              }
              autoComplete="off"
              autoCorrect="off"
              autoCapitalize="off"
              className="min-w-0 flex-1 rounded-2xl px-3.5 py-2.5 text-base font-semibold tracking-wide outline-none disabled:opacity-50 sm:px-4 sm:py-3 sm:text-lg"
              style={{
                backgroundColor: 'var(--md-surface-container-highest)',
                color: 'var(--md-on-surface)',
                border: '1px solid var(--md-outline-variant)',
              }}
            />
            <button
              type="submit"
              disabled={!isMyTurn}
              aria-label="Submit word"
              className="inline-flex shrink-0 cursor-pointer items-center justify-center rounded-2xl px-4 py-2.5 font-bold transition-transform active:scale-95 disabled:cursor-not-allowed disabled:opacity-45 sm:px-5 sm:py-3"
              style={{
                backgroundColor: 'var(--md-primary)',
                color: 'var(--md-on-primary)',
              }}
            >
              <Send className="h-5 w-5" />
            </button>
          </div>

          {state.wordError && (
            <p className="text-xs font-semibold" style={{ color: 'var(--md-error)' }}>
              {state.wordError}
            </p>
          )}
        </form>

        {/* Match Actions */}
        <div className="flex flex-wrap justify-center gap-3 pt-1">
          {!state.isSolo && (
            <button
              type="button"
              onClick={onRequestEndGame}
              className="cursor-pointer rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
              style={{
                backgroundColor: 'var(--md-secondary-container)',
                color: 'var(--md-on-secondary-container)',
              }}
            >
              Request End Match
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirmGiveUp(true)}
            className="inline-flex cursor-pointer items-center gap-1.5 rounded-full px-4 py-2 text-xs font-semibold transition-opacity hover:opacity-85"
            style={{
              backgroundColor: 'var(--md-error-container)',
              color: 'var(--md-on-error-container)',
            }}
          >
            <Flag className="h-3.5 w-3.5" />
            {state.isSolo ? 'End Run' : 'Give Up'}
          </button>
        </div>
      </div>

      {/* Word Log (side column on desktop) */}
      <div className="lg:col-span-5">
        <WordLogPanel title="Words Played" entries={state.wordLog} tallOnDesktop />
      </div>

      {/* Give Up Confirmation Modal */}
      <ConfirmDialog
        open={confirmGiveUp}
        title={state.isSolo ? 'End Solo Run?' : 'Give Up Match?'}
        description={
          state.isSolo
            ? 'Your current word chain will finish and your score will be recorded.'
            : 'Giving up forfeits the current match to your opponent.'
        }
        confirmLabel={state.isSolo ? 'End Run' : 'Give Up'}
        destructive
        onConfirm={() => {
          setConfirmGiveUp(false);
          onGiveUp();
        }}
        onCancel={() => setConfirmGiveUp(false)}
      />

      {/* Opponent End Game Request Modal */}
      <ConfirmDialog
        open={!!state.endGameRequestFrom}
        title="End Match Early?"
        description={`${state.endGameRequestFrom ?? 'Your opponent'} wants to end the game now. Winner will be decided by current score.`}
        confirmLabel="Accept"
        cancelLabel="Decline"
        onConfirm={onAcceptEndGame}
        onCancel={onDeclineEndGame}
      />
    </div>
  );
}
