import type {
  CreateRoomPayload,
  GameMode,
  JoinRoomPayload,
  StartSoloPayload,
} from '@wordduel/shared';
import { BookOpen, ChevronDown, Swords, Trophy, User, Users } from 'lucide-react';
import { useEffect, useState } from 'react';

const SAVED_NAME_KEY = 'wordduel_name';

interface LobbyScreenProps {
  connected: boolean;
  pbScore: number;
  pbChain: number;
  initialRoomCode: string;
  onStartSolo: (payload: StartSoloPayload) => void;
  onCreateRoom: (payload: CreateRoomPayload) => void;
  onJoinRoom: (payload: JoinRoomPayload) => void;
}

export function LobbyScreen({
  connected,
  pbScore,
  pbChain,
  initialRoomCode,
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

  // Multiplayer Create
  const [turnSeconds, setTurnSeconds] = useState<number>(15);
  const [durationPreset, setDurationPreset] = useState<string>('300');
  const [customSeconds, setCustomSeconds] = useState<string>('90');
  const [mode, setMode] = useState<GameMode>('elimination');
  const [createErr, setCreateErr] = useState<string>('');

  // Multiplayer Join
  const [joinCode, setJoinCode] = useState<string>(initialRoomCode);
  const [joinErr, setJoinErr] = useState<string>('');

  // Solo
  const [soloTimer, setSoloTimer] = useState<number>(15);
  const [soloMode, setSoloMode] = useState<GameMode>('elimination');
  const [rulesOpen, setRulesOpen] = useState<boolean>(false);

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

  const handleCreate = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim();
    if (!trimmed) {
      setCreateErr('Enter your display name first.');
      return;
    }
    let gameDuration = Number.parseInt(durationPreset, 10) || 0;
    if (durationPreset === 'custom') {
      gameDuration = Number.parseInt(customSeconds, 10) || 0;
      if (gameDuration < 30 || gameDuration > 3600) {
        setCreateErr('Custom duration must be between 30 and 3600 seconds.');
        return;
      }
    }
    setCreateErr('');
    persistName(trimmed);
    onCreateRoom({ name: trimmed, turnSeconds, gameDuration, mode });
  };

  const handleJoin = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedName = name.trim();
    const cleanCode = joinCode.trim().toUpperCase();
    if (!trimmedName) {
      setJoinErr('Enter your display name first.');
      return;
    }
    if (cleanCode.length !== 5) {
      setJoinErr('Enter the 5-character room code.');
      return;
    }
    setJoinErr('');
    persistName(trimmedName);
    onJoinRoom({ name: trimmedName, code: cleanCode });
  };

  const handleSolo = (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = name.trim() || 'Player';
    persistName(trimmed);
    onStartSolo({ name: trimmed, turnSeconds: soloTimer, mode: soloMode });
  };

  return (
    <div className="animate-fade-up w-full space-y-4">
      {/* Sliding Pill Segmented M3 Tab Switcher */}
      <div
        className="relative grid grid-cols-2 rounded-full p-1"
        style={{
          backgroundColor: 'var(--md-surface-container-high)',
          border: '1px solid var(--md-outline-variant)',
        }}
      >
        <span
          aria-hidden="true"
          className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-full transition-transform duration-300 ease-out"
          style={{
            backgroundColor: 'var(--md-secondary-container)',
            transform: tab === 'solo' ? 'translateX(100%)' : 'translateX(0%)',
          }}
        />
        <button
          type="button"
          onClick={() => setTab('multi')}
          className="relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition-colors"
          style={{
            color:
              tab === 'multi' ? 'var(--md-on-secondary-container)' : 'var(--md-on-surface-variant)',
          }}
        >
          <Users className="h-4 w-4" />
          Multiplayer
        </button>
        <button
          type="button"
          onClick={() => setTab('solo')}
          className="relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-full py-2.5 text-sm font-bold transition-colors"
          style={{
            color:
              tab === 'solo' ? 'var(--md-on-secondary-container)' : 'var(--md-on-surface-variant)',
          }}
        >
          <User className="h-4 w-4" />
          Solo Endless
        </button>
      </div>

      {tab === 'multi' ? (
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-stretch">
          {/* Left Column: Display Name + Join Room */}
          <div className="flex flex-col gap-4">
            <div
              className="rounded-3xl p-4 sm:rounded-[28px] sm:p-5"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <label
                htmlFor="player-name"
                className="block text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Display Name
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
                placeholder="Enter your name..."
                autoComplete="off"
                className="mt-2 w-full rounded-2xl px-4 py-3 text-base font-medium outline-none transition-shadow focus:ring-2"
                style={{
                  backgroundColor: 'var(--md-surface-container-highest)',
                  color: 'var(--md-on-surface)',
                  border: '1px solid var(--md-outline-variant)',
                }}
              />
            </div>

            {/* Join Room Card (prioritized first if invite link prefilled a code) */}
            <form
              onSubmit={handleJoin}
              className="flex flex-1 flex-col justify-between rounded-3xl p-4 sm:rounded-[28px] sm:p-5"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: initialRoomCode
                  ? '2px solid var(--md-primary)'
                  : '1px solid var(--md-outline-variant)',
              }}
            >
              <div>
                <div className="flex items-center justify-between">
                  <h2 className="text-base font-bold">Join a Match</h2>
                  {initialRoomCode && (
                    <span
                      className="rounded-full px-2.5 py-0.5 text-xs font-semibold"
                      style={{
                        backgroundColor: 'var(--md-primary-container)',
                        color: 'var(--md-on-primary-container)',
                      }}
                    >
                      Invite Link
                    </span>
                  )}
                </div>
                <p className="mt-1 text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                  Enter a 5-character room code from your friend.
                </p>
              </div>

              <div className="mt-4">
                <div className="flex flex-col gap-2.5 sm:flex-row">
                  <input
                    type="text"
                    value={joinCode}
                    onChange={(e) => {
                      setJoinCode(e.target.value.toUpperCase());
                      if (joinErr) setJoinErr('');
                    }}
                    maxLength={5}
                    placeholder="CODE"
                    aria-label="Room code"
                    autoComplete="off"
                    className="font-mono-code w-full rounded-2xl px-4 py-3 text-center text-lg font-bold tracking-[0.22em] uppercase outline-none sm:w-32"
                    style={{
                      backgroundColor: 'var(--md-surface-container-highest)',
                      color: 'var(--md-on-surface)',
                      border: '1px solid var(--md-outline-variant)',
                    }}
                  />
                  <button
                    type="submit"
                    disabled={!connected}
                    className="wd-btn-glow flex-1 cursor-pointer rounded-full px-5 py-3 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
                    style={{
                      backgroundColor: 'var(--md-primary)',
                      color: 'var(--md-on-primary)',
                    }}
                  >
                    Join Room
                  </button>
                </div>
                {joinErr && (
                  <p className="mt-2 text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                    {joinErr}
                  </p>
                )}
              </div>
            </form>
          </div>

          {/* Right Column: Create Room Card */}
          <form
            onSubmit={handleCreate}
            className="flex flex-col justify-between space-y-4 rounded-3xl p-4 sm:rounded-[28px] sm:p-5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="flex items-center gap-2">
              <Swords className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
              <h2 className="text-base font-bold">Create Room</h2>
            </div>

            <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
              <div>
                <label
                  htmlFor="turn-timer"
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Turn Timer
                </label>
                <select
                  id="turn-timer"
                  value={turnSeconds}
                  onChange={(e) => setTurnSeconds(Number.parseInt(e.target.value, 10))}
                  className="mt-1.5 w-full rounded-2xl px-3 py-2.5 text-sm font-medium outline-none"
                  style={{
                    backgroundColor: 'var(--md-surface-container-highest)',
                    color: 'var(--md-on-surface)',
                    border: '1px solid var(--md-outline-variant)',
                  }}
                >
                  <option value={0}>No Timer</option>
                  <option value={5}>5 seconds</option>
                  <option value={10}>10 seconds</option>
                  <option value={15}>15 seconds</option>
                  <option value={20}>20 seconds</option>
                  <option value={30}>30 seconds</option>
                </select>
              </div>

              <div>
                <label
                  htmlFor="game-duration"
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Match Length
                </label>
                <select
                  id="game-duration"
                  value={durationPreset}
                  onChange={(e) => setDurationPreset(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl px-3 py-2.5 text-sm font-medium outline-none"
                  style={{
                    backgroundColor: 'var(--md-surface-container-highest)',
                    color: 'var(--md-on-surface)',
                    border: '1px solid var(--md-outline-variant)',
                  }}
                >
                  <option value="0">No Limit</option>
                  <option value="120">2 minutes</option>
                  <option value="300">5 minutes</option>
                  <option value="600">10 minutes</option>
                  <option value="custom">Custom (sec)</option>
                </select>
              </div>
            </div>

            {durationPreset === 'custom' && (
              <div>
                <label
                  htmlFor="custom-seconds"
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Custom Duration (30 – 3600 seconds)
                </label>
                <input
                  id="custom-seconds"
                  type="number"
                  min={30}
                  max={3600}
                  value={customSeconds}
                  onChange={(e) => setCustomSeconds(e.target.value)}
                  className="mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-sm font-medium outline-none"
                  style={{
                    backgroundColor: 'var(--md-surface-container-highest)',
                    color: 'var(--md-on-surface)',
                    border: '1px solid var(--md-outline-variant)',
                  }}
                />
              </div>
            )}

            <div>
              <span
                className="block text-xs font-semibold"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Mistake Rule
              </span>
              <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                {(['elimination', 'penalty'] as const).map((opt) => (
                  <button
                    key={opt}
                    type="button"
                    onClick={() => setMode(opt)}
                    className="cursor-pointer rounded-2xl px-3 py-2.5 text-left text-xs transition-all"
                    style={{
                      backgroundColor:
                        mode === opt
                          ? 'var(--md-primary-container)'
                          : 'var(--md-surface-container-highest)',
                      color:
                        mode === opt
                          ? 'var(--md-on-primary-container)'
                          : 'var(--md-on-surface-variant)',
                      border:
                        mode === opt
                          ? '1px solid var(--md-primary)'
                          : '1px solid var(--md-outline-variant)',
                    }}
                  >
                    <div className="font-bold capitalize">{opt}</div>
                    <div className="mt-0.5 opacity-80">
                      {opt === 'elimination' ? '1 mistake ends match' : '-3 pts per mistake'}
                    </div>
                  </button>
                ))}
              </div>
            </div>

            {createErr && (
              <p className="text-xs font-medium" style={{ color: 'var(--md-error)' }}>
                {createErr}
              </p>
            )}

            <button
              type="submit"
              disabled={!connected}
              className="wd-btn-glow w-full cursor-pointer rounded-full py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                backgroundColor: 'var(--md-primary)',
                color: 'var(--md-on-primary)',
              }}
            >
              Create Room
            </button>
          </form>
        </div>
      ) : (
        /* Solo Endless Grid */
        <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-stretch">
          {/* Left Column: Display Name + Personal Best */}
          <div className="flex flex-col gap-4">
            <div
              className="rounded-3xl p-4 sm:rounded-[28px] sm:p-5"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <label
                htmlFor="solo-player-name"
                className="block text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Display Name
              </label>
              <input
                id="solo-player-name"
                type="text"
                value={name}
                onChange={(e) => {
                  setName(e.target.value);
                  if (createErr) setCreateErr('');
                  if (joinErr) setJoinErr('');
                }}
                maxLength={16}
                placeholder="Enter your name..."
                autoComplete="off"
                className="mt-2 w-full rounded-2xl px-4 py-3 text-base font-medium outline-none transition-shadow focus:ring-2"
                style={{
                  backgroundColor: 'var(--md-surface-container-highest)',
                  color: 'var(--md-on-surface)',
                  border: '1px solid var(--md-outline-variant)',
                }}
              />
            </div>

            <div
              className="flex flex-1 items-center justify-around rounded-3xl p-5 sm:rounded-[28px]"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <div className="text-center">
                <div
                  className="flex items-center justify-center gap-1 text-xs font-semibold uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  <Trophy className="h-3.5 w-3.5" style={{ color: 'var(--md-primary)' }} />
                  Best Score
                </div>
                <div
                  className="mt-1.5 text-3xl font-extrabold"
                  style={{ color: 'var(--md-primary)' }}
                >
                  {pbScore}
                </div>
              </div>
              <div className="h-10 w-px" style={{ backgroundColor: 'var(--md-outline-variant)' }} />
              <div className="text-center">
                <div
                  className="text-xs font-semibold uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Longest Chain
                </div>
                <div
                  className="mt-1.5 text-3xl font-extrabold"
                  style={{ color: 'var(--md-tertiary)' }}
                >
                  {pbChain}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column: Solo Run Config */}
          <form
            onSubmit={handleSolo}
            className="flex flex-col justify-between space-y-4 rounded-3xl p-4 sm:rounded-[28px] sm:p-5"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <div className="space-y-4">
              <div className="flex items-center gap-2">
                <User className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
                <h2 className="text-base font-bold">Solo Endless Run</h2>
              </div>

              <div>
                <label
                  htmlFor="solo-timer"
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Turn Timer
                </label>
                <select
                  id="solo-timer"
                  value={soloTimer}
                  onChange={(e) => setSoloTimer(Number.parseInt(e.target.value, 10))}
                  className="mt-1.5 w-full rounded-2xl px-3.5 py-2.5 text-sm font-medium outline-none"
                  style={{
                    backgroundColor: 'var(--md-surface-container-highest)',
                    color: 'var(--md-on-surface)',
                    border: '1px solid var(--md-outline-variant)',
                  }}
                >
                  <option value={0}>No Timer (Relaxed)</option>
                  <option value={5}>5 seconds</option>
                  <option value={10}>10 seconds</option>
                  <option value={15}>15 seconds</option>
                  <option value={20}>20 seconds</option>
                  <option value={30}>30 seconds</option>
                </select>
              </div>

              <div>
                <span
                  className="block text-xs font-semibold"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Mistake Rule
                </span>
                <div className="mt-1.5 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {(['elimination', 'penalty'] as const).map((opt) => (
                    <button
                      key={opt}
                      type="button"
                      onClick={() => setSoloMode(opt)}
                      className="cursor-pointer rounded-2xl px-3 py-2.5 text-left text-xs transition-all"
                      style={{
                        backgroundColor:
                          soloMode === opt
                            ? 'var(--md-primary-container)'
                            : 'var(--md-surface-container-highest)',
                        color:
                          soloMode === opt
                            ? 'var(--md-on-primary-container)'
                            : 'var(--md-on-surface-variant)',
                        border:
                          soloMode === opt
                            ? '1px solid var(--md-primary)'
                            : '1px solid var(--md-outline-variant)',
                      }}
                    >
                      <div className="font-bold capitalize">{opt}</div>
                      <div className="mt-0.5 opacity-80">
                        {opt === 'elimination' ? '1 mistake ends run' : '-3 pts per mistake'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            </div>

            <button
              type="submit"
              disabled={!connected}
              className="wd-btn-glow w-full cursor-pointer rounded-full py-3.5 text-sm font-bold disabled:cursor-not-allowed disabled:opacity-50"
              style={{
                backgroundColor: 'var(--md-primary)',
                color: 'var(--md-on-primary)',
              }}
            >
              Start Solo Run
            </button>
          </form>
        </div>
      )}

      {/* Collapsible Rules & Scoring Dropdown */}
      <section
        className="w-full overflow-hidden rounded-3xl transition-colors sm:rounded-[28px]"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          color: 'var(--md-on-surface-variant)',
          border: '1px solid var(--md-outline-variant)',
        }}
      >
        <button
          type="button"
          onClick={() => setRulesOpen((open) => !open)}
          aria-expanded={rulesOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left transition-colors sm:px-5"
        >
          <div className="flex min-w-0 items-center gap-3">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-2xl"
              style={{
                backgroundColor: 'var(--md-secondary-container)',
                color: 'var(--md-on-secondary-container)',
              }}
            >
              <BookOpen className="h-4 w-4" />
            </div>
            <div className="min-w-0">
              <div
                className="text-sm font-bold tracking-tight"
                style={{ color: 'var(--md-on-surface)' }}
              >
                How to Play &amp; Rules
              </div>
              <div className="truncate text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                Word chain, scoring formula &amp; match modes
              </div>
            </div>
          </div>

          <ChevronDown
            className={`h-5 w-5 shrink-0 transition-transform duration-200 ${rulesOpen ? 'rotate-180' : ''}`}
            style={{ color: 'var(--md-on-surface-variant)' }}
          />
        </button>

        <div className={`wd-collapse ${rulesOpen ? 'open' : ''}`}>
          <div>
            <div
              className="space-y-3.5 px-4 pb-5 pt-3 text-xs leading-relaxed sm:px-5"
              style={{ borderTop: '1px solid var(--md-outline-variant)' }}
            >
              {/* Core Chain Rule */}
              <div>
                <h3
                  className="font-bold uppercase tracking-wider"
                  style={{ color: 'var(--md-primary)' }}
                >
                  1. Word Chain Basics
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>Enter any valid English word (2+ letters, A–Z only) to open the chain.</li>
                  <li>
                    Every next word must start with the <strong>last letter</strong> of the previous
                    word:
                    <span className="ml-1 font-semibold" style={{ color: 'var(--md-primary)' }}>
                      tiger → rabbit → thorn → night
                    </span>
                    .
                  </li>
                  <li>Words cannot be repeated within the same match.</li>
                </ul>
              </div>

              {/* Mistake Modes */}
              <div>
                <h3
                  className="font-bold uppercase tracking-wider"
                  style={{ color: 'var(--md-primary)' }}
                >
                  2. Mistakes &amp; Timers
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>
                    A mistake occurs when you use the wrong starting letter, repeat a word, submit
                    an unrecognized word, or let the turn timer reach zero.
                  </li>
                  <li>
                    <strong>Elimination Mode:</strong> One mistake ends the match immediately
                    (opponent wins, or solo run ends).
                  </li>
                  <li>
                    <strong>Penalty Mode:</strong> Each mistake deducts <strong>3 points</strong>{' '}
                    (floored at 0) and passes the turn without ending the match.
                  </li>
                  <li>
                    <strong>Match Clock (Multiplayer):</strong> If a match duration is set, the
                    highest score when the clock runs out wins (equal scores result in a draw).
                  </li>
                </ul>
              </div>

              {/* Scoring Tiers */}
              <div>
                <h3
                  className="font-bold uppercase tracking-wider"
                  style={{ color: 'var(--md-primary)' }}
                >
                  3. Scoring Formula
                </h3>
                <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
                  {[
                    { len: '2–4 letters', pts: '1 pt' },
                    { len: '5 letters', pts: '3 pts (+1 bonus)' },
                    { len: '6 letters', pts: '4 pts (+1 bonus)' },
                    { len: '7+ letters', pts: '(len − 3) + 3 bonus' },
                  ].map((tier) => (
                    <div
                      key={tier.len}
                      className="flex items-center justify-between rounded-xl px-3 py-2"
                      style={{
                        backgroundColor: 'var(--md-surface-container)',
                        border: '1px solid var(--md-outline-variant)',
                      }}
                    >
                      <span className="font-semibold" style={{ color: 'var(--md-on-surface)' }}>
                        {tier.len}
                      </span>
                      <span
                        className="font-mono-code font-bold"
                        style={{ color: 'var(--md-primary)' }}
                      >
                        {tier.pts}
                      </span>
                    </div>
                  ))}
                </div>
              </div>

              {/* Controls & Reconnect */}
              <div>
                <h3
                  className="font-bold uppercase tracking-wider"
                  style={{ color: 'var(--md-primary)' }}
                >
                  4. Match Controls
                </h3>
                <ul className="mt-1.5 list-disc space-y-1 pl-4">
                  <li>
                    <strong>Mutual End Game:</strong> Either multiplayer player can propose ending
                    early to settle the winner by current score.
                  </li>
                  <li>
                    <strong>Rematch:</strong> Both players can rematch inside the same room without
                    re-entering a code.
                  </li>
                  <li>
                    <strong>Reconnect Protection:</strong> If your connection drops briefly or you
                    switch apps to share a room code, your seat is held for{' '}
                    <strong>25 seconds</strong>.
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
