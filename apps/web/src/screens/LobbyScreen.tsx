import type {
  CreateRoomPayload,
  GameMode,
  JoinRoomPayload,
  StartSoloPayload,
} from '@wordduel/shared';
import { BookOpen, ChevronDown, Flame, Sparkles, Swords, Trophy, User, Users } from 'lucide-react';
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

const SCORING_TIERS = [
  { len: '2–4 letters', pts: '1 pt' },
  { len: '5 letters', pts: '3 pts (+1 bonus)' },
  { len: '6 letters', pts: '4 pts (+1 bonus)' },
  { len: '7+ letters', pts: '(len − 3) + 3 bonus' },
];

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
    const cleanCode = joinCode
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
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

  const rulesBody = (
    <div className="space-y-4 text-xs leading-relaxed sm:text-sm">
      <div>
        <h3 className="font-bold tracking-widest uppercase" style={{ color: 'var(--md-primary)' }}>
          1. Word Chain Basics
        </h3>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>Enter any valid English word (2+ letters, A–Z only) to open the chain.</li>
          <li>
            Every next word must start with the <strong>last letter</strong> of the previous word:
            <span className="ml-1 font-bold" style={{ color: 'var(--wd-warn)' }}>
              tiger → rabbit → thorn → night
            </span>
            .
          </li>
          <li>Words cannot be repeated within the same match.</li>
        </ul>
      </div>

      <div>
        <h3 className="font-bold tracking-widest uppercase" style={{ color: 'var(--md-primary)' }}>
          2. Mistakes &amp; Timers
        </h3>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>
            Wrong starting letter, repeat word, unrecognized word, or timeout counts as a mistake.
          </li>
          <li>
            <strong>Elimination:</strong> 1 mistake ends the match immediately.
          </li>
          <li>
            <strong>Penalty:</strong> Each mistake deducts <strong>3 points</strong> (floored at 0)
            and passes the turn.
          </li>
          <li>
            <strong>Match Clock:</strong> Highest score when the clock expires wins (ties draw).
          </li>
        </ul>
      </div>

      <div>
        <h3 className="font-bold tracking-widest uppercase" style={{ color: 'var(--md-primary)' }}>
          3. Scoring Formula
        </h3>
        <div className="mt-2 grid grid-cols-1 gap-2 sm:grid-cols-2">
          {SCORING_TIERS.map((tier) => (
            <div
              key={tier.len}
              className="flex items-center justify-between rounded-xl px-3 py-2"
              style={{
                backgroundColor: 'var(--md-surface-container-highest)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <span className="font-semibold" style={{ color: 'var(--md-on-surface)' }}>
                {tier.len}
              </span>
              <span className="font-mono-code font-bold" style={{ color: 'var(--wd-go)' }}>
                {tier.pts}
              </span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="font-bold tracking-widest uppercase" style={{ color: 'var(--md-primary)' }}>
          4. Match Controls
        </h3>
        <ul className="mt-1.5 list-disc space-y-1 pl-4">
          <li>
            <strong>Mutual End Game:</strong> Propose ending early to settle by current score.
          </li>
          <li>
            <strong>Rematch:</strong> Rematch inside the same room without a new code.
          </li>
          <li>
            <strong>Reconnect Shield:</strong> Your seat is held for <strong>25 seconds</strong> if
            you drop briefly.
          </li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-up w-full space-y-5">
      {/* Desktop / Tablet Hero Arcade Marquee */}
      <section
        className="wd-arcade-panel flex flex-col items-start justify-between gap-4 p-4 sm:flex-row sm:items-center sm:p-5 lg:p-6"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          border: '2px solid var(--md-outline-variant)',
        }}
      >
        <div className="space-y-1">
          <div className="flex flex-wrap items-center gap-2">
            <span
              className="inline-flex items-center gap-1.5 rounded-lg px-2.5 py-0.5 text-[11px] font-bold tracking-widest uppercase"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-on-primary-container)',
              }}
            >
              <Sparkles className="h-3.5 w-3.5" style={{ color: 'var(--wd-warn)' }} />
              Retro Arcade Edition
            </span>
            <span
              className="animate-arcade-blink text-xs font-bold tracking-widest uppercase"
              style={{ color: 'var(--wd-go)' }}
            >
              ● Press Start
            </span>
          </div>
          <h2 className="animate-marquee-float text-2xl font-bold tracking-wider uppercase sm:text-3xl lg:text-4xl">
            Chain Fast. Score Big.
          </h2>
          <p className="text-xs sm:text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
            Outsmart friends in real-time 1v1 duels or push your record in Solo Endless.
          </p>
        </div>

        <div className="flex w-full shrink-0 gap-2.5 sm:w-auto">
          <div
            className="wd-arcade-panel flex flex-1 flex-col items-center px-4 py-2.5 sm:min-w-[112px] sm:flex-none"
            style={{
              backgroundColor: 'var(--md-primary-container)',
              color: 'var(--md-on-primary-container)',
              border: '2px solid var(--md-primary)',
            }}
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest uppercase opacity-85">
              <Trophy className="h-3 w-3" style={{ color: 'var(--wd-warn)' }} />
              Best
            </span>
            <span className="font-mono-code text-xl font-bold sm:text-2xl">{pbScore}</span>
          </div>
          <div
            className="wd-arcade-panel flex flex-1 flex-col items-center px-4 py-2.5 sm:min-w-[112px] sm:flex-none"
            style={{
              backgroundColor: 'var(--md-tertiary-container)',
              color: 'var(--md-on-tertiary-container)',
              border: '2px solid var(--md-tertiary)',
            }}
          >
            <span className="inline-flex items-center gap-1 text-[10px] font-bold tracking-widest uppercase opacity-85">
              <Flame className="h-3 w-3" />
              Chain
            </span>
            <span className="font-mono-code text-xl font-bold sm:text-2xl">{pbChain}</span>
          </div>
        </div>
      </section>

      {/* Fluid 12-col Arena: Left 7 cols Play Cabinet / Right 5 cols Always-Visible Rules on Desktop */}
      <div className="grid grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
        <div className="space-y-4 lg:col-span-7 xl:col-span-8">
          {/* Sliding Retro Tab Switcher */}
          <div
            className="wd-arcade-panel relative grid grid-cols-2 p-1"
            style={{
              backgroundColor: 'var(--md-surface-container-high)',
              border: '2px solid var(--md-outline-variant)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-xl transition-transform duration-250 ease-out"
              style={{
                backgroundColor: 'var(--md-secondary-container)',
                border: '1px solid var(--md-primary)',
                transform: tab === 'solo' ? 'translateX(100%)' : 'translateX(0%)',
              }}
            />
            <button
              type="button"
              onClick={() => setTab('multi')}
              className="relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold tracking-wider uppercase transition-colors"
              style={{
                color:
                  tab === 'multi'
                    ? 'var(--md-on-secondary-container)'
                    : 'var(--md-on-surface-variant)',
              }}
            >
              <Users className="h-4 w-4" />
              Multiplayer
            </button>
            <button
              type="button"
              onClick={() => setTab('solo')}
              className="relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-xl py-3 text-sm font-bold tracking-wider uppercase transition-colors"
              style={{
                color:
                  tab === 'solo'
                    ? 'var(--md-on-secondary-container)'
                    : 'var(--md-on-surface-variant)',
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
                  className="wd-arcade-panel p-4 sm:p-5"
                  style={{
                    backgroundColor: 'var(--md-surface-container)',
                    border: '2px solid var(--md-outline-variant)',
                  }}
                >
                  <label
                    htmlFor="player-name"
                    className="block text-xs font-bold tracking-widest uppercase"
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
                    placeholder="Enter player name..."
                    autoComplete="off"
                    className="mt-2 w-full rounded-xl px-4 py-3 text-base font-semibold outline-none transition-shadow focus:ring-2"
                    style={{
                      backgroundColor: 'var(--md-surface-container-highest)',
                      color: 'var(--md-on-surface)',
                      border: '2px solid var(--md-outline-variant)',
                    }}
                  />
                </div>

                {/* Join Room Card */}
                <form
                  onSubmit={handleJoin}
                  className="wd-arcade-panel flex flex-1 flex-col justify-between p-4 sm:p-5"
                  style={{
                    backgroundColor: 'var(--md-surface-container)',
                    border: initialRoomCode
                      ? '2px solid var(--md-primary)'
                      : '2px solid var(--md-outline-variant)',
                  }}
                >
                  <div>
                    <div className="flex items-center justify-between">
                      <h2 className="text-base font-bold tracking-wider uppercase">Join a Match</h2>
                      {initialRoomCode && (
                        <span
                          className="rounded-md px-2 py-0.5 text-[10px] font-bold uppercase"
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
                          setJoinCode(
                            e.target.value
                              .toUpperCase()
                              .replace(/[^A-Z0-9]/g, '')
                              .slice(0, 5),
                          );
                          if (joinErr) setJoinErr('');
                        }}
                        maxLength={5}
                        placeholder="CODE"
                        aria-label="Room code"
                        autoComplete="off"
                        className="font-mono-code w-full rounded-xl px-4 py-3 text-center text-lg font-bold tracking-[0.22em] uppercase outline-none sm:w-36"
                        style={{
                          backgroundColor: 'var(--md-surface-container-highest)',
                          color: 'var(--wd-warn)',
                          border: '2px solid var(--md-outline-variant)',
                        }}
                      />
                      <button
                        type="submit"
                        disabled={!connected}
                        className="wd-arcade-btn flex-1 cursor-pointer rounded-xl px-5 py-3 text-sm font-bold tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-50"
                        style={{
                          backgroundColor: 'var(--md-primary)',
                          color: 'var(--md-on-primary)',
                        }}
                      >
                        Join Room
                      </button>
                    </div>
                    {joinErr && (
                      <p className="mt-2 text-xs font-bold" style={{ color: 'var(--md-error)' }}>
                        {joinErr}
                      </p>
                    )}
                  </div>
                </form>
              </div>

              {/* Right Column: Create Room Card */}
              <form
                onSubmit={handleCreate}
                className="wd-arcade-panel flex flex-col justify-between space-y-4 p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                <div className="flex items-center gap-2">
                  <Swords className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
                  <h2 className="text-base font-bold tracking-wider uppercase">Create Room</h2>
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="turn-timer"
                      className="block text-xs font-bold uppercase"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      Turn Timer
                    </label>
                    <select
                      id="turn-timer"
                      value={turnSeconds}
                      onChange={(e) => setTurnSeconds(Number.parseInt(e.target.value, 10))}
                      className="mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--md-surface-container-highest)',
                        color: 'var(--md-on-surface)',
                        border: '2px solid var(--md-outline-variant)',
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
                      className="block text-xs font-bold uppercase"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      Match Length
                    </label>
                    <select
                      id="game-duration"
                      value={durationPreset}
                      onChange={(e) => setDurationPreset(e.target.value)}
                      className="mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--md-surface-container-highest)',
                        color: 'var(--md-on-surface)',
                        border: '2px solid var(--md-outline-variant)',
                      }}
                    >
                      <option value="0">Unlimited</option>
                      <option value="120">2 minutes</option>
                      <option value="300">5 minutes</option>
                      <option value="600">10 minutes</option>
                      <option value="custom">Custom...</option>
                    </select>
                  </div>
                </div>

                {durationPreset === 'custom' && (
                  <div>
                    <label
                      htmlFor="custom-duration"
                      className="block text-xs font-bold uppercase"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      Custom Duration (30–3600s)
                    </label>
                    <input
                      id="custom-duration"
                      type="number"
                      min={30}
                      max={3600}
                      value={customSeconds}
                      onChange={(e) => setCustomSeconds(e.target.value)}
                      className="mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--md-surface-container-highest)',
                        color: 'var(--md-on-surface)',
                        border: '2px solid var(--md-outline-variant)',
                      }}
                    />
                  </div>
                )}

                <div>
                  <span
                    className="block text-xs font-bold uppercase"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Mistake Rule
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2.5">
                    {(
                      [
                        { id: 'elimination', label: 'Elimination', desc: '1 mistake ends match' },
                        { id: 'penalty', label: 'Penalty', desc: '-3 pts per mistake' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setMode(opt.id)}
                        className="cursor-pointer rounded-xl p-2.5 text-left transition-all active:scale-95"
                        style={{
                          backgroundColor:
                            mode === opt.id
                              ? 'var(--md-primary-container)'
                              : 'var(--md-surface-container-highest)',
                          color:
                            mode === opt.id
                              ? 'var(--md-on-primary-container)'
                              : 'var(--md-on-surface-variant)',
                          border:
                            mode === opt.id
                              ? '2px solid var(--md-primary)'
                              : '2px solid var(--md-outline-variant)',
                        }}
                      >
                        <div className="text-xs font-bold uppercase">{opt.label}</div>
                        <div className="mt-0.5 text-[11px] opacity-85">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>

                {createErr && (
                  <p className="text-xs font-bold" style={{ color: 'var(--md-error)' }}>
                    {createErr}
                  </p>
                )}

                <button
                  type="submit"
                  disabled={!connected}
                  className="wd-arcade-btn w-full cursor-pointer rounded-xl py-3.5 text-sm font-bold tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-50"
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
            /* Solo Endless Panel */
            <div className="space-y-4">
              <div
                className="wd-arcade-panel p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                <label
                  htmlFor="solo-player-name"
                  className="block text-xs font-bold tracking-widest uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Display Name
                </label>
                <input
                  id="solo-player-name"
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  maxLength={16}
                  placeholder="Enter player name..."
                  autoComplete="off"
                  className="mt-2 w-full rounded-xl px-4 py-3 text-base font-semibold outline-none transition-shadow focus:ring-2"
                  style={{
                    backgroundColor: 'var(--md-surface-container-highest)',
                    color: 'var(--md-on-surface)',
                    border: '2px solid var(--md-outline-variant)',
                  }}
                />
              </div>

              <form
                onSubmit={handleSolo}
                className="wd-arcade-panel space-y-4 p-4 sm:p-5"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                  <div>
                    <label
                      htmlFor="solo-timer"
                      className="block text-xs font-bold uppercase"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      Turn Timer
                    </label>
                    <select
                      id="solo-timer"
                      value={soloTimer}
                      onChange={(e) => setSoloTimer(Number.parseInt(e.target.value, 10))}
                      className="mt-1.5 w-full rounded-xl px-3 py-2.5 text-sm font-semibold outline-none"
                      style={{
                        backgroundColor: 'var(--md-surface-container-highest)',
                        color: 'var(--md-on-surface)',
                        border: '2px solid var(--md-outline-variant)',
                      }}
                    >
                      <option value={0}>Relaxed (No Timer)</option>
                      <option value={5}>5 seconds</option>
                      <option value={10}>10 seconds</option>
                      <option value={15}>15 seconds</option>
                      <option value={20}>20 seconds</option>
                      <option value={30}>30 seconds</option>
                    </select>
                  </div>

                  <div>
                    <span
                      className="block text-xs font-bold uppercase"
                      style={{ color: 'var(--md-on-surface-variant)' }}
                    >
                      Mistake Rule
                    </span>
                    <div className="mt-1.5 grid grid-cols-2 gap-2">
                      {(
                        [
                          { id: 'elimination', label: 'Elimination', desc: '1 mistake ends run' },
                          { id: 'penalty', label: 'Penalty', desc: '-3 pts per mistake' },
                        ] as const
                      ).map((opt) => (
                        <button
                          key={opt.id}
                          type="button"
                          onClick={() => setSoloMode(opt.id)}
                          className="cursor-pointer rounded-xl p-2.5 text-left transition-all active:scale-95"
                          style={{
                            backgroundColor:
                              soloMode === opt.id
                                ? 'var(--md-primary-container)'
                                : 'var(--md-surface-container-highest)',
                            color:
                              soloMode === opt.id
                                ? 'var(--md-on-primary-container)'
                                : 'var(--md-on-surface-variant)',
                            border:
                              soloMode === opt.id
                                ? '2px solid var(--md-primary)'
                                : '2px solid var(--md-outline-variant)',
                          }}
                        >
                          <div className="text-xs font-bold uppercase">{opt.label}</div>
                          <div className="mt-0.5 text-[11px] opacity-85">{opt.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={!connected}
                  className="wd-arcade-btn w-full cursor-pointer rounded-xl py-3.5 text-sm font-bold tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-50"
                  style={{
                    backgroundColor: 'var(--wd-go)',
                    color: 'var(--wd-on-go)',
                  }}
                >
                  Start Solo Run
                </button>
              </form>
            </div>
          )}
        </div>

        {/* Right Side Panel: Always visible on Desktop (lg:), smooth collapsible dropdown on Mobile/Tablet */}
        <section
          className="wd-arcade-panel overflow-hidden lg:col-span-5 xl:col-span-4"
          style={{
            backgroundColor: 'var(--md-surface-container-low)',
            color: 'var(--md-on-surface-variant)',
            border: '2px solid var(--md-outline-variant)',
          }}
        >
          {/* Mobile Accordion Header */}
          <button
            type="button"
            onClick={() => setRulesOpen((open) => !open)}
            aria-expanded={rulesOpen}
            className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left lg:hidden"
          >
            <div className="flex min-w-0 items-center gap-3">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--md-secondary-container)',
                  color: 'var(--md-on-secondary-container)',
                }}
              >
                <BookOpen className="h-4 w-4" />
              </div>
              <div className="min-w-0">
                <div
                  className="text-sm font-bold uppercase"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  How to Play &amp; Rules
                </div>
                <div className="truncate text-xs">
                  Word chain, scoring formula &amp; match modes
                </div>
              </div>
            </div>
            <ChevronDown
              className={`h-5 w-5 shrink-0 transition-transform duration-200 ${rulesOpen ? 'rotate-180' : ''}`}
            />
          </button>

          {/* Mobile Collapsible Body */}
          <div className={`wd-collapse lg:hidden ${rulesOpen ? 'open' : ''}`}>
            <div>
              <div
                className="px-4 pb-5 pt-3"
                style={{ borderTop: '1px solid var(--md-outline-variant)' }}
              >
                {rulesBody}
              </div>
            </div>
          </div>

          {/* Desktop Always-Visible Arcade Guide */}
          <div className="hidden p-5 lg:block">
            <div className="mb-4 flex items-center gap-2.5">
              <div
                className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl"
                style={{
                  backgroundColor: 'var(--md-secondary-container)',
                  color: 'var(--md-on-secondary-container)',
                }}
              >
                <BookOpen className="h-4 w-4" />
              </div>
              <div>
                <h3
                  className="text-sm font-bold tracking-wider uppercase"
                  style={{ color: 'var(--md-on-surface)' }}
                >
                  How to Play &amp; Rules
                </h3>
                <p className="text-xs">Quick arcade manual</p>
              </div>
            </div>
            {rulesBody}
          </div>
        </section>
      </div>
    </div>
  );
}
