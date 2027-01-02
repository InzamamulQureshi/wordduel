import type {
  CreateRoomPayload,
  GameMode,
  JoinRoomPayload,
  StartSoloPayload,
} from '@wordduel/shared';
import { BookOpen, ChevronDown, Swords, User, Users } from 'lucide-react';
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
  { len: '5 letters', pts: '3 pts (+1)' },
  { len: '6 letters', pts: '4 pts (+1)' },
  { len: '7+ letters', pts: '(len − 3) + 3' },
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

  const [turnSeconds, setTurnSeconds] = useState<number>(15);
  const [durationPreset, setDurationPreset] = useState<string>('300');
  const [customSeconds, setCustomSeconds] = useState<string>('90');
  const [mode, setMode] = useState<GameMode>('elimination');
  const [createErr, setCreateErr] = useState<string>('');

  const [joinCode, setJoinCode] = useState<string>(initialRoomCode);
  const [joinErr, setJoinErr] = useState<string>('');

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
        setCreateErr('Custom duration must be 30–3600 seconds.');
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
    <div className="space-y-4 text-sm leading-snug">
      <div>
        <h3 className="tracking-wider uppercase" style={{ color: 'var(--md-primary)' }}>
          1. Chain Basics
        </h3>
        <ul
          className="mt-1 list-disc space-y-1 pl-4"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          <li>Open with any real English word (2+ letters, A–Z only).</li>
          <li>
            Each word starts with the last letter of the previous one:{' '}
            <span style={{ color: 'var(--wd-warn)' }}>
              tiger -&gt; rabbit -&gt; thorn -&gt; night
            </span>
          </li>
          <li>No repeated words in the same match.</li>
        </ul>
      </div>

      <div>
        <h3 className="tracking-wider uppercase" style={{ color: 'var(--md-primary)' }}>
          2. Mistakes &amp; Timers
        </h3>
        <ul
          className="mt-1 list-disc space-y-1 pl-4"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          <li>Wrong start letter, repeat, unknown word, or timeout counts as a mistake.</li>
          <li>
            <span style={{ color: 'var(--md-on-surface)' }}>Elimination:</span> 1 mistake ends the
            match.
          </li>
          <li>
            <span style={{ color: 'var(--md-on-surface)' }}>Penalty:</span> −3 pts (min 0) and
            passes turn.
          </li>
          <li>Highest score when match clock ends wins. Ties draw.</li>
        </ul>
      </div>

      <div>
        <h3 className="tracking-wider uppercase" style={{ color: 'var(--md-primary)' }}>
          3. Scoring
        </h3>
        <div className="mt-1.5 flex flex-col gap-1.5">
          {SCORING_TIERS.map((tier) => (
            <div
              key={tier.len}
              className="flex items-center justify-between rounded-lg px-3 py-1.5 whitespace-nowrap"
              style={{
                backgroundColor: 'var(--md-surface-container-highest)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <span style={{ color: 'var(--md-on-surface)' }}>{tier.len}</span>
              <span style={{ color: 'var(--wd-go)' }}>{tier.pts}</span>
            </div>
          ))}
        </div>
      </div>

      <div>
        <h3 className="tracking-wider uppercase" style={{ color: 'var(--md-primary)' }}>
          4. Controls
        </h3>
        <ul
          className="mt-1 list-disc space-y-1 pl-4"
          style={{ color: 'var(--md-on-surface-variant)' }}
        >
          <li>Mutual end game settles by current score.</li>
          <li>Rematch stays inside the same room.</li>
          <li>Seat held for 25 seconds on brief disconnects.</li>
        </ul>
      </div>
    </div>
  );

  return (
    <div className="animate-fade-up grid w-full grid-cols-1 gap-5 lg:grid-cols-12 lg:items-start">
      {/* Left Play Area */}
      <div className="space-y-4 lg:col-span-7 xl:col-span-8">
        {/* Top Row: Sliding Mode Switcher + Compact Personal Best */}
        <div className="flex flex-col gap-3 sm:flex-row sm:items-stretch">
          <div
            className="wd-arcade-panel relative grid flex-1 grid-cols-2 p-1"
            style={{
              backgroundColor: 'var(--md-surface-container-high)',
              border: '2px solid var(--md-outline-variant)',
            }}
          >
            <span
              aria-hidden="true"
              className="pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-4px)] rounded-lg transition-transform duration-200 ease-out"
              style={{
                backgroundColor: 'var(--md-secondary-container)',
                border: '1px solid var(--md-primary)',
                transform: tab === 'solo' ? 'translateX(100%)' : 'translateX(0%)',
              }}
            />
            <button
              type="button"
              onClick={() => setTab('multi')}
              className="relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2.5 text-base tracking-wide uppercase transition-colors"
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
              className="relative z-10 flex cursor-pointer items-center justify-center gap-2 rounded-lg py-2.5 text-base tracking-wide uppercase transition-colors"
              style={{
                color:
                  tab === 'solo'
                    ? 'var(--md-on-secondary-container)'
                    : 'var(--md-on-surface-variant)',
              }}
            >
              <User className="h-4 w-4" />
              Solo
            </button>
          </div>

          <div className="grid grid-cols-2 gap-2.5 sm:flex sm:shrink-0">
            <div
              className="wd-arcade-panel flex items-center justify-center gap-2 px-3.5 py-2 sm:flex-col sm:gap-0 sm:px-4"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <span
                className="text-xs tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Best
              </span>
              <span className="text-xl leading-none" style={{ color: 'var(--wd-warn)' }}>
                {pbScore}
              </span>
            </div>
            <div
              className="wd-arcade-panel flex items-center justify-center gap-2 px-3.5 py-2 sm:flex-col sm:gap-0 sm:px-4"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <span
                className="text-xs tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Chain
              </span>
              <span className="text-xl leading-none" style={{ color: 'var(--md-primary)' }}>
                {pbChain}
              </span>
            </div>
          </div>
        </div>

        {tab === 'multi' ? (
          <div className="grid grid-cols-1 gap-4 md:grid-cols-2 md:items-stretch">
            <div className="flex flex-col gap-4">
              <div
                className="wd-arcade-panel p-4"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              >
                <label
                  htmlFor="player-name"
                  className="block text-sm tracking-wider uppercase"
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
                  placeholder="Your name"
                  autoComplete="off"
                  className="mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-lg outline-none focus:ring-2"
                  style={{
                    backgroundColor: 'var(--md-surface-container-highest)',
                    color: 'var(--md-on-surface)',
                    border: '2px solid var(--md-outline-variant)',
                  }}
                />
              </div>

              <form
                onSubmit={handleJoin}
                className="wd-arcade-panel flex flex-1 flex-col justify-between p-4"
                style={{
                  backgroundColor: 'var(--md-surface-container)',
                  border: initialRoomCode
                    ? '2px solid var(--md-primary)'
                    : '2px solid var(--md-outline-variant)',
                }}
              >
                <div>
                  <div className="flex items-center justify-between">
                    <h2 className="text-lg tracking-wide uppercase">Join Room</h2>
                    {initialRoomCode && (
                      <span
                        className="rounded-md px-2 py-0.5 text-xs uppercase"
                        style={{
                          backgroundColor: 'var(--md-primary-container)',
                          color: 'var(--md-on-primary-container)',
                        }}
                      >
                        Invite
                      </span>
                    )}
                  </div>
                  <p className="mt-0.5 text-sm" style={{ color: 'var(--md-on-surface-variant)' }}>
                    Enter a 5-letter room code.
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
                      className="w-full rounded-lg px-3.5 py-2.5 text-center text-xl tracking-[0.2em] uppercase outline-none sm:w-32"
                      style={{
                        backgroundColor: 'var(--md-surface-container-highest)',
                        color: 'var(--wd-warn)',
                        border: '2px solid var(--md-outline-variant)',
                      }}
                    />
                    <button
                      type="submit"
                      disabled={!connected}
                      className="wd-arcade-btn flex-1 cursor-pointer px-4 py-2.5 text-base tracking-wide uppercase disabled:cursor-not-allowed disabled:opacity-45"
                      style={{
                        backgroundColor: 'var(--md-primary)',
                        color: 'var(--md-on-primary)',
                      }}
                    >
                      Join
                    </button>
                  </div>
                  {joinErr && (
                    <p className="mt-2 text-sm" style={{ color: 'var(--md-error)' }}>
                      {joinErr}
                    </p>
                  )}
                </div>
              </form>
            </div>

            <form
              onSubmit={handleCreate}
              className="wd-arcade-panel flex flex-col justify-between space-y-4 p-4"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <div className="flex items-center gap-2">
                <Swords className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
                <h2 className="text-lg tracking-wide uppercase">Create Room</h2>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="turn-timer"
                    className="block text-xs tracking-wider uppercase"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Turn Timer
                  </label>
                  <select
                    id="turn-timer"
                    value={turnSeconds}
                    onChange={(e) => setTurnSeconds(Number.parseInt(e.target.value, 10))}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-base outline-none"
                    style={{
                      backgroundColor: 'var(--md-surface-container-highest)',
                      color: 'var(--md-on-surface)',
                      border: '2px solid var(--md-outline-variant)',
                    }}
                  >
                    <option value={0}>Off</option>
                    <option value={5}>5s</option>
                    <option value={10}>10s</option>
                    <option value={15}>15s</option>
                    <option value={20}>20s</option>
                    <option value={30}>30s</option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="game-duration"
                    className="block text-xs tracking-wider uppercase"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Match Length
                  </label>
                  <select
                    id="game-duration"
                    value={durationPreset}
                    onChange={(e) => setDurationPreset(e.target.value)}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-base outline-none"
                    style={{
                      backgroundColor: 'var(--md-surface-container-highest)',
                      color: 'var(--md-on-surface)',
                      border: '2px solid var(--md-outline-variant)',
                    }}
                  >
                    <option value="0">Unlimited</option>
                    <option value="120">2 min</option>
                    <option value="300">5 min</option>
                    <option value="600">10 min</option>
                    <option value="custom">Custom</option>
                  </select>
                </div>
              </div>

              {durationPreset === 'custom' && (
                <div>
                  <label
                    htmlFor="custom-duration"
                    className="block text-xs tracking-wider uppercase"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Seconds (30–3600)
                  </label>
                  <input
                    id="custom-duration"
                    type="number"
                    min={30}
                    max={3600}
                    value={customSeconds}
                    onChange={(e) => setCustomSeconds(e.target.value)}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-base outline-none"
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
                  className="block text-xs tracking-wider uppercase"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  Mistake Rule
                </span>
                <div className="mt-1.5 grid grid-cols-2 gap-2">
                  {(
                    [
                      { id: 'elimination', label: 'Elimination', desc: '1 miss ends it' },
                      { id: 'penalty', label: 'Penalty', desc: '−3 pts per miss' },
                    ] as const
                  ).map((opt) => (
                    <button
                      key={opt.id}
                      type="button"
                      onClick={() => setMode(opt.id)}
                      className="cursor-pointer rounded-lg p-2.5 text-left transition-colors"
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
                      <div className="text-base leading-none uppercase">{opt.label}</div>
                      <div className="mt-1 text-xs opacity-85">{opt.desc}</div>
                    </button>
                  ))}
                </div>
              </div>

              {createErr && (
                <p className="text-sm" style={{ color: 'var(--md-error)' }}>
                  {createErr}
                </p>
              )}

              <button
                type="submit"
                disabled={!connected}
                className="wd-arcade-btn w-full cursor-pointer py-3 text-lg tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-45"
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
          <div className="space-y-4">
            <div
              className="wd-arcade-panel p-4"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <label
                htmlFor="solo-player-name"
                className="block text-sm tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Name
              </label>
              <input
                id="solo-player-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={16}
                placeholder="Your name"
                autoComplete="off"
                className="mt-1.5 w-full rounded-lg px-3.5 py-2.5 text-lg outline-none focus:ring-2"
                style={{
                  backgroundColor: 'var(--md-surface-container-highest)',
                  color: 'var(--md-on-surface)',
                  border: '2px solid var(--md-outline-variant)',
                }}
              />
            </div>

            <form
              onSubmit={handleSolo}
              className="wd-arcade-panel space-y-4 p-4"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-2">
                <div>
                  <label
                    htmlFor="solo-timer"
                    className="block text-xs tracking-wider uppercase"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Turn Timer
                  </label>
                  <select
                    id="solo-timer"
                    value={soloTimer}
                    onChange={(e) => setSoloTimer(Number.parseInt(e.target.value, 10))}
                    className="mt-1 w-full rounded-lg px-3 py-2 text-base outline-none"
                    style={{
                      backgroundColor: 'var(--md-surface-container-highest)',
                      color: 'var(--md-on-surface)',
                      border: '2px solid var(--md-outline-variant)',
                    }}
                  >
                    <option value={0}>Relaxed (Off)</option>
                    <option value={5}>5s</option>
                    <option value={10}>10s</option>
                    <option value={15}>15s</option>
                    <option value={20}>20s</option>
                    <option value={30}>30s</option>
                  </select>
                </div>

                <div>
                  <span
                    className="block text-xs tracking-wider uppercase"
                    style={{ color: 'var(--md-on-surface-variant)' }}
                  >
                    Mistake Rule
                  </span>
                  <div className="mt-1.5 grid grid-cols-2 gap-2">
                    {(
                      [
                        { id: 'elimination', label: 'Elimination', desc: '1 miss ends run' },
                        { id: 'penalty', label: 'Penalty', desc: '−3 pts per miss' },
                      ] as const
                    ).map((opt) => (
                      <button
                        key={opt.id}
                        type="button"
                        onClick={() => setSoloMode(opt.id)}
                        className="cursor-pointer rounded-lg p-2.5 text-left transition-colors"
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
                        <div className="text-base leading-none uppercase">{opt.label}</div>
                        <div className="mt-1 text-xs opacity-85">{opt.desc}</div>
                      </button>
                    ))}
                  </div>
                </div>
              </div>

              <button
                type="submit"
                disabled={!connected}
                className="wd-arcade-btn w-full cursor-pointer py-3 text-lg tracking-wider uppercase disabled:cursor-not-allowed disabled:opacity-45"
                style={{
                  backgroundColor: 'var(--wd-go)',
                  color: 'var(--wd-on-go)',
                }}
              >
                Start Solo
              </button>
            </form>
          </div>
        )}
      </div>

      {/* Right Rules Column */}
      <section
        className="wd-arcade-panel overflow-hidden lg:col-span-5 xl:col-span-4"
        style={{
          backgroundColor: 'var(--md-surface-container-low)',
          color: 'var(--md-on-surface-variant)',
          border: '2px solid var(--md-outline-variant)',
        }}
      >
        <button
          type="button"
          onClick={() => setRulesOpen((open) => !open)}
          aria-expanded={rulesOpen}
          className="flex w-full cursor-pointer items-center justify-between gap-3 p-4 text-left lg:hidden"
        >
          <div className="flex items-center gap-2.5">
            <BookOpen className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
            <span className="text-lg uppercase" style={{ color: 'var(--md-on-surface)' }}>
              Rules
            </span>
          </div>
          <ChevronDown
            className={`h-5 w-5 shrink-0 transition-transform duration-200 ${rulesOpen ? 'rotate-180' : ''}`}
          />
        </button>

        <div className={`wd-collapse lg:hidden ${rulesOpen ? 'open' : ''}`}>
          <div>
            <div
              className="px-4 pb-4 pt-3"
              style={{ borderTop: '1px solid var(--md-outline-variant)' }}
            >
              {rulesBody}
            </div>
          </div>
        </div>

        <div className="hidden p-4 lg:block">
          <div className="mb-3 flex items-center gap-2">
            <BookOpen className="h-4 w-4" style={{ color: 'var(--md-primary)' }} />
            <h2
              className="text-lg tracking-wide uppercase"
              style={{ color: 'var(--md-on-surface)' }}
            >
              Rules
            </h2>
          </div>
          {rulesBody}
        </div>
      </section>
    </div>
  );
}
