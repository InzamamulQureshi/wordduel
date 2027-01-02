import type {
  CreateRoomPayload,
  GameMode,
  JoinRoomPayload,
  StartSoloPayload,
} from '@wordduel/shared';
import { useEffect, useState } from 'react';

const SAVED_NAME_KEY = 'wordduel_name';
const TIMER_OPTIONS = [0, 5, 10, 15, 20, 30];
const DURATION_OPTIONS = [
  { value: '0', label: 'UNLIMITED' },
  { value: '120', label: '2M' },
  { value: '300', label: '5M' },
  { value: '600', label: '10M' },
  { value: 'custom', label: 'CUSTOM' },
];

interface LobbyScreenProps {
  connected: boolean;
  pbScore: number;
  pbChain: number;
  initialRoomCode: string;
  onOpenRules: () => void;
  onStartSolo: (payload: StartSoloPayload) => void;
  onCreateRoom: (payload: CreateRoomPayload) => void;
  onJoinRoom: (payload: JoinRoomPayload) => void;
}

export function LobbyScreen({
  connected,
  pbScore,
  pbChain,
  initialRoomCode,
  onOpenRules,
  onStartSolo,
  onCreateRoom,
  onJoinRoom,
}: LobbyScreenProps) {
  const [tab, setTab] = useState<'multi' | 'solo'>('multi');
  const [name, setName] = useState<string>(() => {
    try {
      return localStorage.getItem(SAVED_NAME_KEY) ?? '';
    } catch {
      return '';
    }
  });

  const [turnSeconds, setTurnSeconds] = useState<number>(15);
  const [durationPreset, setDurationPreset] = useState<string>('300');
  const [customSeconds, setCustomSeconds] = useState<string>('90');
  const [mode, setMode] = useState<GameMode>('elimination');
  const [createErr, setCreateErr] = useState<string>('');

  const [joinCode, setJoinCode] = useState<string>(initialRoomCode);
  const [joinErr, setJoinErr] = useState<string>('');

  const [soloTimer, setSoloTimer] = useState<number>(15);
  const [soloMode, setSoloMode] = useState<GameMode>('elimination');

  useEffect(() => {
    if (initialRoomCode) {
      setTab('multi');
      setJoinCode(initialRoomCode);
    }
  }, [initialRoomCode]);

  const persistName = (value: string) => {
    try {
      if (value.trim()) localStorage.setItem(SAVED_NAME_KEY, value.trim());
    } catch {
      // ignore
    }
  };

  const cycleTimer = (current: number, setter: (v: number) => void) => {
    const idx = TIMER_OPTIONS.indexOf(current);
    setter(TIMER_OPTIONS[(idx + 1) % TIMER_OPTIONS.length] ?? 15);
  };

  const cycleDuration = () => {
    const idx = DURATION_OPTIONS.findIndex((d) => d.value === durationPreset);
    const next = DURATION_OPTIONS[(idx + 1) % DURATION_OPTIONS.length];
    if (next) setDurationPreset(next.value);
    setCreateErr('');
  };

  const handleCreate = () => {
    const trimmed = name.trim();
    if (!trimmed) {
      setCreateErr('Enter your name first.');
      return;
    }
    let gameDuration = Number.parseInt(durationPreset, 10) || 0;
    if (durationPreset === 'custom') {
      gameDuration = Number.parseInt(customSeconds, 10) || 0;
      if (gameDuration < 30 || gameDuration > 3600) {
        setCreateErr('Custom clock must be 30–3600s.');
        return;
      }
    }
    setCreateErr('');
    setJoinErr('');
    persistName(trimmed);
    onCreateRoom({ name: trimmed, turnSeconds, gameDuration, mode });
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanCode = joinCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    if (!trimmedName) {
      setJoinErr('Enter your name first.');
      return;
    }
    if (cleanCode.length !== 5) {
      setJoinErr('Enter the 5-letter room code.');
      return;
    }
    setJoinErr('');
    setCreateErr('');
    persistName(trimmedName);
    onJoinRoom({ name: trimmedName, code: cleanCode });
  };

  const handleSolo = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim() || 'Player';
    persistName(trimmed);
    onStartSolo({ name: trimmed, turnSeconds: soloTimer, mode: soloMode });
  };

  const activeDurationLabel =
    DURATION_OPTIONS.find((d) => d.value === durationPreset)?.label ?? '5M';

  return (
    <div className="animate-fade-up mx-auto w-full max-w-lg space-y-7 text-center">
      {/* Classic Coin-Op Title */}
      <div className="space-y-1.5">
        <div
          className="text-xs tracking-[0.28em] uppercase sm:text-sm"
          style={{ color: 'var(--wd-go)' }}
        >
          HI-SCORE {String(pbScore).padStart(5, '0')} • CHAIN {pbChain}
        </div>
        <h1
          className="text-5xl leading-none tracking-[0.14em] uppercase sm:text-7xl"
          style={{
            color: 'var(--md-primary)',
            textShadow: '0 4px 0 var(--md-tertiary)',
          }}
        >
          WordDuel
        </h1>
      </div>

      {/* ▶ Cursor Mode Selector */}
      <div className="flex flex-col items-center gap-2 text-lg tracking-[0.16em] uppercase sm:text-xl">
        <button
          type="button"
          onClick={() => setTab('multi')}
          className="cursor-pointer py-1 transition-colors"
          style={{ color: tab === 'multi' ? 'var(--wd-hi)' : 'var(--md-on-surface-variant)' }}
        >
          {tab === 'multi' ? '▶ ' : '\u00A0\u00A0'}Multiplayer
        </button>
        <button
          type="button"
          onClick={() => setTab('solo')}
          className="cursor-pointer py-1 transition-colors"
          style={{ color: tab === 'solo' ? 'var(--wd-hi)' : 'var(--md-on-surface-variant)' }}
        >
          {tab === 'solo' ? '▶ ' : '\u00A0\u00A0'}Solo Endless
        </button>
      </div>

      {/* Player Name Underline Input */}
      <div className="flex items-center justify-center gap-3">
        <label
          htmlFor="player-name"
          className="shrink-0 text-sm tracking-widest uppercase"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          Name
        </label>
        <input
          id="player-name"
          type="text"
          value={name}
          onChange={(e) => {
            setName(e.target.value);
            if (createErr) setCreateErr('');
            if (joinErr) setJoinErr('');
          }}
          maxLength={16}
          placeholder="ENTER NAME"
          autoComplete="off"
          className="wd-arc-input w-48 py-1.5 text-center text-xl tracking-widest uppercase sm:w-56"
        />
      </div>

      {tab === 'multi' ? (
        <div className="space-y-5">
          {/* Inline clickable Arcade Config Strip */}
          <div
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm tracking-wider uppercase"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            <button
              type="button"
              onClick={() => cycleTimer(turnSeconds, setTurnSeconds)}
              className="cursor-pointer hover:opacity-100"
            >
              Timer:{' '}
              <span style={{ color: 'var(--md-on-surface)' }}>
                {turnSeconds === 0 ? 'OFF' : `${turnSeconds}S`}
              </span>
            </button>
            <button
              type="button"
              onClick={cycleDuration}
              className="cursor-pointer hover:opacity-100"
            >
              Clock: <span style={{ color: 'var(--md-on-surface)' }}>{activeDurationLabel}</span>
            </button>
            <button
              type="button"
              onClick={() => setMode((m) => (m === 'elimination' ? 'penalty' : 'elimination'))}
              className="cursor-pointer hover:opacity-100"
            >
              Rule:{' '}
              <span
                style={{
                  color: mode === 'elimination' ? 'var(--md-primary)' : 'var(--wd-go)',
                }}
              >
                {mode}
              </span>
            </button>
          </div>

          {durationPreset === 'custom' && (
            <div className="flex items-center justify-center gap-3 text-sm uppercase">
              <label htmlFor="custom-seconds" style={{ color: 'var(--md-on-surface-variant)' }}>
                Custom Sec (30–3600)
              </label>
              <input
                id="custom-seconds"
                type="number"
                min={30}
                max={3600}
                value={customSeconds}
                onChange={(e) => setCustomSeconds(e.target.value)}
                className="wd-arc-input w-24 py-1 text-center text-lg"
              />
            </div>
          )}

          {/* Phone-first stacked controls / side-by-side on desktop */}
          <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
            <button
              type="button"
              disabled={!connected}
              onClick={handleCreate}
              className="wd-arc-btn w-full cursor-pointer py-3 text-lg tracking-[0.16em] uppercase disabled:cursor-not-allowed disabled:opacity-45 sm:flex-1"
              style={{
                backgroundColor: 'var(--md-primary)',
                color: 'var(--md-on-primary)',
              }}
            >
              Create Room
            </button>

            <form onSubmit={handleJoin} className="flex w-full items-stretch gap-2.5 sm:flex-1">
              <input
                type="text"
                value={joinCode}
                onChange={(e) => {
                  setJoinCode(
                    e.target.value
                      .toUpperCase()
                      .replace(/[^A-Z0-9]/g, '')
                      .slice(0, 5),
                  );
                  if (joinErr) setJoinErr('');
                }}
                maxLength={5}
                placeholder={initialRoomCode ? initialRoomCode : 'CODE'}
                aria-label="Room code"
                autoComplete="off"
                className="wd-arc-input min-w-0 flex-1 py-2 text-center text-xl tracking-[0.22em] uppercase"
                style={{ color: 'var(--wd-hi)' }}
              />
              <button
                type="submit"
                disabled={!connected}
                className="wd-arc-btn shrink-0 cursor-pointer px-5 py-3 text-lg tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-45"
                style={{
                  backgroundColor: 'var(--md-surface-container-highest)',
                  color: 'var(--md-on-surface)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                Join
              </button>
            </form>
          </div>

          {initialRoomCode && (
            <div className="text-xs uppercase tracking-widest" style={{ color: 'var(--wd-go)' }}>
              Invite link detected: {initialRoomCode}
            </div>
          )}

          {(createErr || joinErr) && (
            <p className="text-sm uppercase" style={{ color: 'var(--wd-danger)' }}>
              {createErr || joinErr}
            </p>
          )}
        </div>
      ) : (
        <form onSubmit={handleSolo} className="space-y-5">
          <div
            className="flex flex-wrap items-center justify-center gap-x-5 gap-y-2 text-sm tracking-wider uppercase"
            style={{ color: 'var(--md-on-surface-variant)' }}
          >
            <button
              type="button"
              onClick={() => cycleTimer(soloTimer, setSoloTimer)}
              className="cursor-pointer hover:opacity-100"
            >
              Timer:{' '}
              <span style={{ color: 'var(--md-on-surface)' }}>
                {soloTimer === 0 ? 'RELAXED' : `${soloTimer}S`}
              </span>
            </button>
            <button
              type="button"
              onClick={() => setSoloMode((m) => (m === 'elimination' ? 'penalty' : 'elimination'))}
              className="cursor-pointer hover:opacity-100"
            >
              Rule:{' '}
              <span
                style={{
                  color: soloMode === 'elimination' ? 'var(--md-primary)' : 'var(--wd-go)',
                }}
              >
                {soloMode}
              </span>
            </button>
          </div>

          <button
            type="submit"
            disabled={!connected}
            className="wd-arc-btn w-full cursor-pointer py-3.5 text-xl tracking-[0.2em] uppercase disabled:cursor-not-allowed disabled:opacity-45"
            style={{
              backgroundColor: 'var(--wd-go)',
              color: 'var(--wd-on-go)',
            }}
          >
            Press Start
          </button>
        </form>
      )}

      {/* Always-accessible Rules link */}
      <div className="pt-2">
        <button
          type="button"
          onClick={onOpenRules}
          className="cursor-pointer text-sm tracking-[0.18em] uppercase underline underline-offset-4 hover:opacity-100"
          style={{ color: 'var(--wd-hi)' }}
        >
          How to Play &amp; Scoring
        </button>
      </div>
    </div>
  );
}
