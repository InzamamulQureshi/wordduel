import { Flag, Send } from 'lucide-react';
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

interface ScoreBurst {
  id: number;
  label: string;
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
  const [acceptFlash, setAcceptFlash] = useState(false);
  const [scoreBurst, setScoreBurst] = useState<ScoreBurst | null>(null);
  const inputRef = useRef<HTMLInputElement>(null);
  const lastTickSecRef = useRef<number | null>(null);
  const lastWordCountRef = useRef<number>(state.wordLog.length);
  const flashTimerRef = useRef<number | null>(null);
  const burstTimerRef = useRef<number | null>(null);

  const isMyTurn = state.isSolo || state.currentPlayer === state.myPlayerId;

  useEffect(() => {
    if (!state.turnEndsAt && !state.gameEndsAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [state.turnEndsAt, state.gameEndsAt]);

  useEffect(() => {
    void state.turnEndsAt;
    lastTickSecRef.current = null;
  }, [state.turnEndsAt]);

  useEffect(() => {
    void state.round;
    if (isMyTurn) inputRef.current?.focus();
  }, [isMyTurn, state.round]);

  useEffect(() => {
    if (!state.wordError && !state.penaltyFlash) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 320);
    return () => window.clearTimeout(id);
  }, [state.wordError, state.penaltyFlash]);

  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  const wordCount = state.wordLog.length;
  const latestEntry = wordCount > 0 ? state.wordLog[wordCount - 1] : undefined;
  useEffect(() => {
    if (wordCount > lastWordCountRef.current && latestEntry) {
      const tag =
        latestEntry.pts >= 7
          ? 'HUGE!'
          : latestEntry.pts >= 4
            ? 'NICE!'
            : latestEntry.pts >= 3
              ? 'GOOD!'
              : '';
      setScoreBurst({
        id: Date.now(),
        label: `+${latestEntry.pts}${tag ? ` ${tag}` : ''}`,
      });
      setAcceptFlash(true);
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
      flashTimerRef.current = window.setTimeout(() => setAcceptFlash(false), 450);
      burstTimerRef.current = window.setTimeout(() => setScoreBurst(null), 980);
    }
    lastWordCountRef.current = wordCount;
  }, [wordCount, latestEntry]);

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

  const timerColor =
    turnPct > 50 ? 'var(--wd-go)' : turnPct > 25 ? 'var(--wd-warn)' : 'var(--wd-danger)';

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

  const lastWordPrefix = state.lastWord ? state.lastWord.slice(0, -1).toUpperCase() : '';
  const lastWordEnd = state.lastWord ? state.lastWord.slice(-1).toUpperCase() : '';

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!isMyTurn) return;
    const trimmed = word.trim().toLowerCase();
    if (!trimmed) {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 300);
      inputRef.current?.focus();
      return;
    }
    onSubmitWord(trimmed);
    setWord('');
  };

  return (
    <div className="animate-fade-up mx-auto w-full max-w-xl space-y-6 text-center">
      {/* Turn Timer + Optional Match Clock directly on open floor */}
      {(state.turnSeconds > 0 || (!state.isSolo && state.gameEndsAt)) && (
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm tracking-widest uppercase">
            <span
              className={isMyTurn && !state.isSolo ? 'animate-arc-blink' : ''}
              style={{ color: isMyTurn ? 'var(--wd-hi)' : 'var(--md-on-surface-variant)' }}
            >
              {state.isSolo
                ? `WORD #${state.round}`
                : isMyTurn
                  ? '▶ YOUR TURN'
                  : `WAITING: ${activePlayer?.name ?? 'OPPONENT'}`}
            </span>

            <div className="flex items-center gap-4">
              {!state.isSolo && state.gameEndsAt && (
                <span style={{ color: 'var(--md-on-surface-variant)' }}>
                  CLOCK {gameMins}:{gameSecs.toString().padStart(2, '0')}
                </span>
              )}
              {state.turnSeconds > 0 && (
                <span
                  className={isLowTurn ? 'animate-pulse-soft' : ''}
                  style={{ color: timerColor }}
                >
                  TIME {String(turnRemainingSec).padStart(2, '0')}
                </span>
              )}
            </div>
          </div>

          {state.turnSeconds > 0 && (
            <div
              className="wd-arc-bar h-4 w-full overflow-hidden"
              style={{
                backgroundColor: 'var(--md-surface-container-lowest)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <div
                className="h-full transition-all duration-100"
                style={{ width: `${turnPct}%`, backgroundColor: timerColor }}
              />
            </div>
          )}

          {!state.isSolo && state.gameEndsAt && (
            <div
              className="h-1.5 w-full overflow-hidden"
              style={{ backgroundColor: 'var(--md-surface-container-lowest)' }}
            >
              <div
                className="h-full transition-all duration-100"
                style={{ width: `${gamePct}%`, backgroundColor: 'var(--wd-warn)' }}
              />
            </div>
          )}
        </div>
      )}

      {state.opponentConnectionNotice && (
        <div className="text-sm uppercase" style={{ color: 'var(--wd-hi)' }}>
          {state.opponentConnectionNotice}
        </div>
      )}

      {/* Open Stage: Giant Last Word + Floating Score Burst */}
      <div className={`relative py-3 ${acceptFlash ? 'animate-accept-flash' : ''}`}>
        {scoreBurst && (
          <div
            key={scoreBurst.id}
            className="animate-float-burst pointer-events-none absolute -top-3 left-1/2 z-20 whitespace-nowrap text-xl tracking-wider uppercase"
            style={{
              color: 'var(--wd-go)',
              textShadow: '0 2px 0 #000',
            }}
          >
            {scoreBurst.label}
          </div>
        )}

        {state.lastWord ? (
          <>
            <div
              className="text-xs tracking-[0.28em] uppercase"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Last Word • {state.mode}
            </div>
            <div
              key={`last-${state.lastWord}`}
              className="animate-fade-up mt-1 text-5xl leading-none tracking-[0.12em] uppercase [overflow-wrap:anywhere] sm:text-7xl"
              style={{ textShadow: '0 4px 0 var(--wd-shadow)' }}
            >
              <span>{lastWordPrefix}</span>
              <span
                key={`end-${state.round}`}
                className="animate-letter-bounce inline-block"
                style={{
                  color: 'var(--wd-hi)',
                  textDecoration: 'underline',
                  textUnderlineOffset: '6px',
                }}
              >
                {lastWordEnd}
              </span>
            </div>
            {state.lastDefinition && (
              <p
                className="mx-auto mt-3 line-clamp-2 max-w-md text-sm"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                {state.lastDefinition}
              </p>
            )}
          </>
        ) : (
          <div className="space-y-1 py-4">
            <div
              className="text-xs tracking-[0.28em] uppercase"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              {state.mode}
            </div>
            <div className="text-2xl tracking-wider uppercase sm:text-3xl">
              Enter any English word
            </div>
          </div>
        )}
      </div>

      {state.penaltyFlash && (
        <div
          className="animate-fade-up text-base uppercase tracking-wider"
          style={{ color: 'var(--wd-danger)' }}
        >
          {state.penaltyFlash}
        </div>
      )}

      {/* Word Input + Chunky Emerald GO Button */}
      <form
        onSubmit={handleSubmit}
        className={`flex items-stretch gap-3 ${shaking ? 'animate-shake' : ''}`}
      >
        <input
          ref={inputRef}
          type="text"
          value={word}
          onChange={(e) => setWord(e.target.value)}
          disabled={!isMyTurn}
          maxLength={30}
          placeholder={
            state.expectedStart ? `STARTS WITH ${state.expectedStart.toUpperCase()}...` : 'TYPE...'
          }
          autoComplete="off"
          autoCorrect="off"
          autoCapitalize="off"
          className="wd-arc-input min-w-0 flex-1 px-2 py-2.5 text-center text-2xl tracking-[0.14em] uppercase disabled:opacity-45 sm:text-3xl"
        />
        <button
          type="submit"
          disabled={!isMyTurn}
          aria-label="Submit word"
          className="wd-arc-btn inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 px-6 py-3 text-xl tracking-widest uppercase disabled:cursor-not-allowed disabled:opacity-45"
          style={{
            backgroundColor: isMyTurn ? 'var(--wd-go)' : 'var(--md-surface-container-highest)',
            color: isMyTurn ? 'var(--wd-on-go)' : 'var(--md-on-surface-variant)',
          }}
        >
          <span>Go</span>
          <Send className="h-4 w-4" />
        </button>
      </form>

      {state.wordError && (
        <p className="animate-fade-up text-base uppercase" style={{ color: 'var(--wd-danger)' }}>
          {state.wordError}
        </p>
      )}

      {/* Unboxed inline Word Log */}
      <WordLogPanel title="Words Played" entries={state.wordLog} />

      {/* Match Actions */}
      <div className="flex flex-wrap justify-center gap-6 text-sm tracking-widest uppercase">
        {!state.isSolo && (
          <button
            type="button"
            onClick={onRequestEndGame}
            className="cursor-pointer opacity-80 hover:opacity-100 hover:underline"
            style={{ color: 'var(--wd-hi)' }}
          >
            Request End
          </button>
        )}
        <button
          type="button"
          onClick={() => setConfirmGiveUp(true)}
          className="inline-flex cursor-pointer items-center gap-1.5 opacity-85 hover:opacity-100 hover:underline"
          style={{ color: 'var(--wd-danger)' }}
        >
          <Flag className="h-3.5 w-3.5" />
          {state.isSolo ? 'End Run' : 'Give Up'}
        </button>
      </div>

      <ConfirmDialog
        open={confirmGiveUp}
        title={state.isSolo ? 'End Solo Run?' : 'Give Up Match?'}
        description={
          state.isSolo
            ? 'Your current chain ends and your score is saved.'
            : 'Forfeits this match to your opponent.'
        }
        confirmLabel={state.isSolo ? 'End Run' : 'Give Up'}
        destructive
        onConfirm={() => {
          setConfirmGiveUp(false);
          onGiveUp();
        }}
        onCancel={() => setConfirmGiveUp(false)}
      />

      <ConfirmDialog
        open={!!state.endGameRequestFrom}
        title="End Match Early?"
        description={`${state.endGameRequestFrom ?? 'Your opponent'} wants to end now and decide by score.`}
        confirmLabel="Accept"
        cancelLabel="Decline"
        onConfirm={onAcceptEndGame}
        onCancel={onDeclineEndGame}
      />
    </div>
  );
}
