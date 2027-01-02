import { Clock, Flag, Send, Sparkles } from 'lucide-react';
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

  // High-frequency tick for smooth segmented arcade progress bars
  useEffect(() => {
    if (!state.turnEndsAt && !state.gameEndsAt) return;
    const id = window.setInterval(() => setNow(Date.now()), 100);
    return () => window.clearInterval(id);
  }, [state.turnEndsAt, state.gameEndsAt]);

  // Reset low-time tick tracker on every new turn timer
  useEffect(() => {
    void state.turnEndsAt;
    lastTickSecRef.current = null;
  }, [state.turnEndsAt]);

  // Focus input when turn activates or solo round advances
  useEffect(() => {
    void state.round;
    if (isMyTurn) {
      inputRef.current?.focus();
    }
  }, [isMyTurn, state.round]);

  // Trigger shake on wordError or penalty
  useEffect(() => {
    if (!state.wordError && !state.penaltyFlash) return;
    setShaking(true);
    const id = window.setTimeout(() => setShaking(false), 360);
    return () => window.clearTimeout(id);
  }, [state.wordError, state.penaltyFlash]);

  // Clean up burst/flash timeouts on unmount only (fixes bug where async definition updates cleared timers)
  useEffect(() => {
    return () => {
      if (flashTimerRef.current !== null) window.clearTimeout(flashTimerRef.current);
      if (burstTimerRef.current !== null) window.clearTimeout(burstTimerRef.current);
    };
  }, []);

  // Celebrate newly accepted word using wordLog.length so definition updates never cancel timers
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
      flashTimerRef.current = window.setTimeout(() => setAcceptFlash(false), 540);
      burstTimerRef.current = window.setTimeout(() => setScoreBurst(null), 1080);
    }
    lastWordCountRef.current = wordCount;
  }, [wordCount, latestEntry]);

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

  const timerColor =
    turnPct > 50 ? 'var(--wd-go)' : turnPct > 25 ? 'var(--wd-warn)' : 'var(--wd-danger)';

  // Crisp chiptune tick in last 5 seconds of your turn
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
    // Do NOT accidentally pop up Give Up dialog on empty Enter/GO tap
    if (!trimmed) {
      setShaking(true);
      window.setTimeout(() => setShaking(false), 320);
      inputRef.current?.focus();
      return;
    }
    onSubmitWord(trimmed);
    setWord('');
  };

  return (
    <div className="animate-fade-up grid w-full grid-cols-1 gap-4 lg:grid-cols-12 lg:items-start lg:gap-5">
      <div className="relative space-y-3.5 lg:col-span-7 xl:col-span-8">
        {/* Match Clock */}
        {!state.isSolo && state.gameEndsAt && (
          <div
            className="wd-arcade-panel px-4 py-2.5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '2px solid var(--md-outline-variant)',
            }}
          >
            <div className="mb-1.5 flex items-center justify-between text-xs font-bold uppercase tracking-wider">
              <span
                className="inline-flex items-center gap-1.5"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                <Clock className="h-3.5 w-3.5" style={{ color: 'var(--wd-warn)' }} />
                Match Time Left
              </span>
              <span className="font-mono-code font-bold" style={{ color: 'var(--wd-warn)' }}>
                {gameMins}:{gameSecs.toString().padStart(2, '0')}
              </span>
            </div>
            <div
              className="wd-arcade-bar h-2.5 w-full overflow-hidden rounded-md"
              style={{ backgroundColor: 'var(--md-surface-container-highest)' }}
            >
              <div
                className="h-full transition-all duration-100"
                style={{
                  width: `${gamePct}%`,
                  backgroundColor: 'var(--wd-warn)',
                  boxShadow: '0 0 8px color-mix(in srgb, var(--wd-warn) 55%, transparent)',
                }}
              />
            </div>
          </div>
        )}

        {/* Turn Timer — segmented retro arcade energy bar */}
        {state.turnSeconds > 0 && (
          <div
            className="wd-arcade-panel px-4 py-3"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: isLowTurn
                ? '2px solid var(--wd-danger)'
                : '2px solid var(--md-outline-variant)',
              transition: 'border-color 200ms ease',
            }}
          >
            <div className="mb-1.5 flex items-baseline justify-between">
              <span
                className="text-xs font-bold tracking-widest uppercase"
                style={{ color: isLowTurn ? 'var(--wd-danger)' : 'var(--md-on-surface-variant)' }}
              >
                Turn Timer
              </span>
              <span
                className={`font-mono-code text-xl font-bold ${isLowTurn ? 'animate-pulse-soft' : ''}`}
                style={{
                  color: timerColor,
                  textShadow: `0 0 12px color-mix(in srgb, ${timerColor} 55%, transparent)`,
                }}
              >
                {turnRemainingSec}s
              </span>
            </div>
            <div
              className="wd-arcade-bar h-3.5 w-full overflow-hidden rounded-md"
              style={{ backgroundColor: 'var(--md-surface-container-highest)' }}
            >
              <div
                className="h-full transition-all duration-100"
                style={{
                  width: `${turnPct}%`,
                  backgroundColor: timerColor,
                  boxShadow: `0 0 12px color-mix(in srgb, ${timerColor} 65%, transparent)`,
                }}
              />
            </div>
          </div>
        )}

        {/* Arcade Scoreboard */}
        <div className="grid grid-cols-[minmax(0,1fr)_auto_minmax(0,1fr)] items-center gap-2.5 sm:gap-3">
          {state.isSolo ? (
            <>
              <div
                className="wd-arcade-panel wd-card-surface min-w-0 overflow-hidden p-3 text-center sm:p-4"
                style={{
                  backgroundColor: 'var(--md-primary-container)',
                  color: 'var(--md-on-primary-container)',
                  border: '2px solid var(--md-primary)',
                  boxShadow:
                    '0 4px 0 var(--wd-shadow), 0 0 20px -6px color-mix(in srgb, var(--md-primary) 55%, transparent)',
                }}
              >
                <div className="truncate text-xs font-bold uppercase tracking-wider">
                  {state.players[0]?.name ?? 'Player'}
                </div>
                <div
                  key={`solo-score-${state.players[0]?.score ?? 0}`}
                  className="font-mono-code animate-score-pop mt-1 text-3xl font-bold sm:text-4xl"
                >
                  {state.players[0]?.score ?? 0}
                </div>
              </div>
              <div className="px-2 text-center">
                <div
                  key={`solo-rnd-${state.round}`}
                  className="font-mono-code animate-score-pop text-xl font-bold sm:text-2xl"
                  style={{ color: 'var(--wd-warn)' }}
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
                className="wd-arcade-panel min-w-0 overflow-hidden p-3 text-center sm:p-4"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  color: 'var(--md-on-surface)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                <div
                  className="text-xs font-bold uppercase tracking-wider"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Best
                </div>
                <div className="font-mono-code mt-1 text-3xl font-bold sm:text-4xl">
                  {state.pbScore}
                </div>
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
                      <div className="px-2 text-center">
                        <div
                          key={`rnd-${state.round}`}
                          className="font-mono-code animate-score-pop text-xl font-bold sm:text-2xl"
                          style={{ color: 'var(--wd-warn)' }}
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
                      className="wd-arcade-panel wd-card-surface min-w-0 overflow-hidden p-3 text-center sm:p-4"
                      style={{
                        backgroundColor: isActive ? activeBg : 'var(--md-surface-container)',
                        color: isActive ? activeText : 'var(--md-on-surface)',
                        border: isActive
                          ? `2px solid ${activeBorder}`
                          : '2px solid var(--md-outline-variant)',
                        boxShadow: isActive
                          ? `0 4px 0 var(--wd-shadow), 0 0 20px -6px color-mix(in srgb, ${activeBorder} 60%, transparent)`
                          : '0 4px 0 var(--wd-shadow)',
                      }}
                    >
                      <div className="truncate text-xs font-bold uppercase tracking-wider">
                        {player.name}
                        {isMe ? ' (You)' : ''}
                      </div>
                      <div
                        key={`score-${player.id}-${player.score}`}
                        className="font-mono-code animate-score-pop mt-1 text-3xl font-bold sm:text-4xl"
                      >
                        {player.score}
                      </div>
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
            className="wd-arcade-panel animate-fade-up px-4 py-2.5 text-center text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--md-tertiary-container)',
              color: 'var(--md-on-tertiary-container)',
              border: '2px solid var(--md-tertiary)',
            }}
          >
            {state.opponentConnectionNotice}
          </div>
        )}

        {/* Last Word Card + Floating Score Burst */}
        <div
          className={`wd-arcade-panel wd-card-surface relative p-4 sm:p-5 ${acceptFlash ? 'animate-accept-flash' : ''}`}
          style={{
            backgroundColor: 'var(--md-surface-container-low)',
            border: acceptFlash ? '2px solid var(--wd-go)' : '2px solid var(--md-outline-variant)',
          }}
        >
          {scoreBurst && (
            <div
              key={scoreBurst.id}
              className="animate-float-burst pointer-events-none absolute top-2 left-1/2 z-20 inline-flex items-center gap-1 rounded-lg px-3.5 py-1 text-xs font-bold whitespace-nowrap uppercase shadow-lg"
              style={{
                backgroundColor: 'var(--wd-go)',
                color: 'var(--wd-on-go)',
                border: '2px solid #052e16',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" />
              {scoreBurst.label}
            </div>
          )}

          {state.lastWord ? (
            <div className="flex items-center justify-between gap-4">
              <div className="min-w-0 flex-1">
                <div
                  className="text-[11px] font-bold tracking-widest uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Last Word
                </div>
                <div
                  key={`last-${state.lastWord}`}
                  className="animate-fade-up mt-0.5 text-2xl font-bold tracking-wider uppercase [overflow-wrap:anywhere] sm:text-3xl"
                >
                  <span>{lastWordPrefix}</span>
                  <span
                    style={{
                      color: 'var(--wd-warn)',
                      textShadow: '0 0 14px color-mix(in srgb, var(--wd-warn) 60%, transparent)',
                    }}
                  >
                    {lastWordEnd}
                  </span>
                </div>
                {state.lastDefinition && (
                  <p
                    className="mt-1 line-clamp-2 text-xs leading-relaxed sm:text-sm"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    {state.lastDefinition}
                  </p>
                )}
              </div>
              <div
                key={`start-${state.expectedStart}-${state.round}`}
                className="animate-letter-bounce flex h-16 w-16 shrink-0 flex-col items-center justify-center rounded-xl sm:h-[72px] sm:w-[72px]"
                style={{
                  backgroundColor: 'var(--md-primary-container)',
                  color: 'var(--md-on-primary-container)',
                  border: '2px solid var(--md-primary)',
                  boxShadow:
                    '0 3px 0 var(--wd-shadow), 0 0 18px -4px color-mix(in srgb, var(--md-primary) 55%, transparent)',
                }}
              >
                <span className="text-[10px] font-bold uppercase opacity-80">Start</span>
                <span className="font-mono-code text-2xl font-bold uppercase sm:text-3xl">
                  {state.expectedStart}
                </span>
              </div>
            </div>
          ) : (
            <div
              className="py-2 text-center text-sm font-semibold uppercase tracking-wider sm:text-base"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              First word — enter any real English word!
            </div>
          )}
        </div>

        {/* Arcade Input Console */}
        <form
          onSubmit={handleSubmit}
          className={`wd-arcade-panel wd-card-surface space-y-3 p-4 sm:p-5 ${
            acceptFlash ? 'animate-accept-flash' : ''
          }`}
          style={{
            backgroundColor: 'var(--md-surface-container)',
            border: isMyTurn
              ? '2px solid var(--md-primary)'
              : '2px solid var(--md-outline-variant)',
          }}
        >
          {isMyTurn && !state.isSolo && (
            <div
              className="animate-turn-glow rounded-xl py-2 text-center text-xs font-bold tracking-[0.22em] uppercase"
              style={{
                backgroundColor: 'color-mix(in srgb, var(--wd-warn) 16%, transparent)',
                color: 'var(--wd-warn)',
                border: '2px solid color-mix(in srgb, var(--wd-warn) 55%, transparent)',
              }}
            >
              ⚡ Your Turn!
            </div>
          )}

          <div className="flex items-center justify-between gap-2">
            <span
              className="rounded-lg px-3 py-1 text-xs font-bold tracking-wider uppercase transition-colors"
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
                  ? 'Make your move'
                  : `Waiting for ${activePlayer?.name ?? 'opponent'}...`}
            </span>

            <span
              className="rounded-lg px-2.5 py-0.5 text-[11px] font-bold tracking-wider uppercase"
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
              className="animate-fade-up rounded-xl px-3.5 py-2 text-center text-xs font-bold uppercase"
              style={{
                backgroundColor: 'var(--md-error-container)',
                color: 'var(--md-on-error-container)',
                border: '1px solid var(--wd-danger)',
              }}
            >
              {state.penaltyFlash}
            </div>
          )}

          <div className={`flex gap-2.5 ${shaking ? 'animate-shake' : ''}`}>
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
              className="min-w-0 flex-1 rounded-xl px-4 py-3 text-base font-bold tracking-wider outline-none transition-shadow focus:ring-2 disabled:opacity-50 sm:text-lg"
              style={{
                backgroundColor: 'var(--md-surface-container-highest)',
                color: 'var(--md-on-surface)',
                border: '2px solid var(--md-outline-variant)',
              }}
            />
            <button
              type="submit"
              disabled={!isMyTurn}
              aria-label="Submit word"
              className="wd-arcade-btn inline-flex shrink-0 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-5 py-3 text-sm font-bold tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-45 sm:px-6"
              style={{
                backgroundColor: isMyTurn ? 'var(--wd-go)' : 'var(--md-primary)',
                color: isMyTurn ? 'var(--wd-on-go)' : 'var(--md-on-primary)',
                boxShadow: isMyTurn
                  ? '0 4px 0 #064e3b, 0 0 18px -4px color-mix(in srgb, var(--wd-go) 65%, transparent)'
                  : undefined,
              }}
            >
              <span>GO</span>
              <Send className="h-4 w-4" />
            </button>
          </div>

          {state.wordError && (
            <p className="animate-fade-up text-xs font-bold" style={{ color: 'var(--md-error)' }}>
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
              className="wd-arcade-btn cursor-pointer rounded-xl px-4 py-2 text-xs font-bold tracking-wider uppercase"
              style={{
                backgroundColor: 'var(--md-secondary-container)',
                color: 'var(--md-on-secondary-container)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              Request End Match
            </button>
          )}
          <button
            type="button"
            onClick={() => setConfirmGiveUp(true)}
            className="wd-arcade-btn inline-flex cursor-pointer items-center gap-1.5 rounded-xl px-4 py-2 text-xs font-bold tracking-wider uppercase"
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

      {/* Right Column: Tall Word Log + Desktop Scoring Quick-Ref */}
      <div className="space-y-4 lg:col-span-5 xl:col-span-4">
        <WordLogPanel title="Words Played" entries={state.wordLog} tallOnDesktop />

        <div
          className="wd-arcade-panel hidden p-4 lg:block"
          style={{
            backgroundColor: 'var(--md-surface-container-low)',
            border: '2px solid var(--md-outline-variant)',
          }}
        >
          <div
            className="mb-2.5 text-xs font-bold tracking-widest uppercase"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            Bonus Scoring
          </div>
          <div className="grid grid-cols-2 gap-2 text-xs">
            {[
              { len: '2–4', pts: '1 pt' },
              { len: '5', pts: '3 pts (+1)' },
              { len: '6', pts: '4 pts (+1)' },
              { len: '7+', pts: '(L−3)+3' },
            ].map((t) => (
              <div
                key={t.len}
                className="flex items-center justify-between rounded-lg px-2.5 py-1.5"
                style={{
                  backgroundColor: 'var(--md-surface-container-highest)',
                  border: '1px solid var(--md-outline-variant)',
                }}
              >
                <span className="font-bold">{t.len} letters</span>
                <span className="font-mono-code font-bold" style={{ color: 'var(--wd-go)' }}>
                  {t.pts}
                </span>
              </div>
            ))}
          </div>
        </div>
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
