import { Info, Moon, Palette, Sun, Swords, Volume2, VolumeX, WifiOff, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AboutDialog } from './components/AboutDialog';
import { useSocket } from './hooks/useSocket';
import { useSound } from './hooks/useSound';
import { GameScreen } from './screens/GameScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { OverScreen } from './screens/OverScreen';
import { WaitingScreen } from './screens/WaitingScreen';
import { createInitialGameState, gameReducer } from './store/gameStore';
import { DEFAULT_SEED_HEX, MATERIAL_YOU_SEEDS, applyMaterialYouTheme } from './theme/materialYou';

const DARK_MODE_KEY = 'wordduel_dark';
const SEED_KEY = 'wordduel_seed';

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialGameState);
  const sound = useSound();
  const lastOverResultRef = useRef<typeof state.gameOverResult>(null);

  const [isDark, setIsDark] = useState<boolean>(() => {
    try {
      const saved = localStorage.getItem(DARK_MODE_KEY);
      if (saved !== null) return saved === 'true';
      return window.matchMedia?.('(prefers-color-scheme: dark)').matches ?? true;
    } catch {
      return true;
    }
  });

  const [seedHex, setSeedHex] = useState<string>(() => {
    try {
      return localStorage.getItem(SEED_KEY) ?? DEFAULT_SEED_HEX;
    } catch {
      return DEFAULT_SEED_HEX;
    }
  });

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);

  const initialRoomCode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const code = (params.get('room') ?? '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    return /^[A-Z0-9]{5}$/.test(code) ? code : '';
  }, []);

  useEffect(() => {
    applyMaterialYouTheme(seedHex, isDark);
    try {
      localStorage.setItem(DARK_MODE_KEY, String(isDark));
      localStorage.setItem(SEED_KEY, seedHex);
    } catch {
      // ignore
    }
  }, [seedHex, isDark]);

  // Play win fanfare only when you actually won (or hit a new solo PB)
  useEffect(() => {
    const result = state.gameOverResult;
    if (!result || result === lastOverResultRef.current) return;
    lastOverResultRef.current = result;
    const myPlayer = state.players.find((p) => p.id === state.myPlayerId);
    const iWon =
      (!result.isSolo && !result.draw && !!result.winner && result.winner === myPlayer?.name) ||
      (result.isSolo && state.isNewBest);
    sound.playGameOver(iWon);
  }, [state.gameOverResult, state.players, state.myPlayerId, state.isNewBest, sound]);

  // Auto-dismiss snackbar after 4s
  useEffect(() => {
    if (!state.snackbar) return;
    const id = window.setTimeout(() => dispatch({ type: 'DISMISS_SNACKBAR' }), 4000);
    return () => window.clearTimeout(id);
  }, [state.snackbar]);

  const actions = useSocket({
    dispatch,
    onAccepted: sound.playAccepted,
    onPenalty: sound.playPenalty,
  });

  const clearPenaltyFlash = useCallback(() => {
    dispatch({ type: 'CLEAR_PENALTY_FLASH' });
  }, []);

  return (
    <div className="wd-ambient-bg flex min-h-screen flex-col overflow-x-clip px-3 pb-6 pt-3 sm:px-6 sm:pt-5 lg:px-10">
      <div className="mx-auto flex w-full max-w-6xl flex-1 flex-col">
        {/* Clean Header */}
        <header className="mb-4 flex items-center justify-between gap-3 sm:mb-5">
          <div className="flex min-w-0 items-center gap-2.5">
            <div
              className="wd-arcade-panel flex h-10 w-10 shrink-0 items-center justify-center rounded-lg"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-on-primary-container)',
                border: '2px solid var(--md-primary)',
              }}
            >
              <Swords className="h-5 w-5" />
            </div>
            <h1 className="min-w-0 truncate text-2xl leading-none tracking-wider uppercase sm:text-3xl">
              WordDuel
            </h1>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              aria-label="About WordDuel"
              className="wd-arcade-btn inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 px-3 text-sm tracking-wide uppercase"
              style={{
                backgroundColor: aboutOpen
                  ? 'var(--md-primary-container)'
                  : 'var(--md-secondary-container)',
                color: aboutOpen
                  ? 'var(--md-on-primary-container)'
                  : 'var(--md-on-secondary-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <Info className="h-4 w-4 shrink-0" />
              <span className="hidden min-[420px]:inline">About</span>
            </button>

            <button
              type="button"
              onClick={sound.toggleMute}
              aria-label={sound.muted ? 'Unmute sounds' : 'Mute sounds'}
              className="wd-arcade-btn flex h-9 w-9 cursor-pointer items-center justify-center"
              style={{
                backgroundColor: 'var(--md-surface-container-high)',
                color: 'var(--md-on-surface)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              {sound.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              aria-label="Choose theme color"
              className="wd-arcade-btn flex h-9 w-9 cursor-pointer items-center justify-center"
              style={{
                backgroundColor: paletteOpen
                  ? 'var(--md-primary-container)'
                  : 'var(--md-surface-container-high)',
                color: paletteOpen ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <Palette className="h-4 w-4" />
            </button>

            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="wd-arcade-btn flex h-9 w-9 cursor-pointer items-center justify-center"
              style={{
                backgroundColor: 'var(--md-surface-container-high)',
                color: 'var(--md-on-surface)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Theme Color Tray */}
        <div className={`wd-collapse ${paletteOpen ? 'open mb-4' : ''}`}>
          <div>
            <div
              className="wd-arcade-panel flex items-center justify-between gap-3 px-4 py-2.5"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <span
                className="text-sm tracking-wide uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Color Theme
              </span>
              <div className="flex items-center gap-2.5">
                {MATERIAL_YOU_SEEDS.map((seed) => {
                  const selected = seed.hex === seedHex;
                  return (
                    <button
                      key={seed.hex}
                      type="button"
                      title={seed.name}
                      aria-label={`${seed.name} theme`}
                      onClick={() => setSeedHex(seed.hex)}
                      className="h-6 w-6 cursor-pointer rounded-md transition-transform hover:scale-110 active:scale-90"
                      style={{
                        backgroundColor: seed.hex,
                        outline: selected ? '2px solid var(--md-on-surface)' : 'none',
                        outlineOffset: '2px',
                      }}
                    />
                  );
                })}
              </div>
            </div>
          </div>
        </div>

        {/* Offline / Reconnecting Banner */}
        {!state.connected && (
          <div
            className="wd-arcade-panel animate-fade-up mb-4 flex items-center justify-center gap-2 px-4 py-2 text-sm tracking-wide uppercase"
            style={{
              backgroundColor: 'var(--md-error-container)',
              color: 'var(--md-on-error-container)',
              border: '2px solid var(--wd-danger)',
            }}
          >
            <WifiOff className="h-4 w-4" />
            <span>
              {state.reconnecting
                ? 'Connection lost — reconnecting...'
                : 'Connecting to game server...'}
            </span>
          </div>
        )}

        {/* Main View */}
        <main key={state.screen} className="animate-fade-up flex flex-1 flex-col justify-center">
          {state.screen === 'lobby' && (
            <LobbyScreen
              connected={state.connected}
              pbScore={state.pbScore}
              pbChain={state.pbChain}
              initialRoomCode={initialRoomCode}
              onStartSolo={actions.startSolo}
              onCreateRoom={actions.createRoom}
              onJoinRoom={actions.joinRoom}
            />
          )}

          {state.screen === 'waiting' && (
            <WaitingScreen
              roomCode={state.roomCode}
              mode={state.mode}
              turnSeconds={state.turnSeconds}
              gameDuration={state.gameDuration}
              onCancel={actions.leaveRoom}
            />
          )}

          {state.screen === 'game' && (
            <GameScreen
              state={state}
              onSubmitWord={actions.submitWord}
              onGiveUp={actions.giveUp}
              onRequestEndGame={actions.requestEndGame}
              onAcceptEndGame={actions.acceptEndGame}
              onDeclineEndGame={actions.declineEndGame}
              onClearPenaltyFlash={clearPenaltyFlash}
              onLowTimeTick={sound.playTick}
            />
          )}

          {state.screen === 'over' && (
            <OverScreen
              state={state}
              onRematch={actions.requestRematch}
              onMainMenu={actions.leaveRoom}
            />
          )}
        </main>

        {/* Quiet Footer */}
        <footer
          className="mt-6 flex items-center justify-between border-t pt-3 text-xs tracking-wide opacity-60"
          style={{
            borderColor: 'var(--md-outline-variant)',
            color: 'var(--md-on-surface-variant)',
          }}
        >
          <span>WordDuel v{__APP_VERSION__}</span>
          <a
            href="https://github.com/InzamamulQureshi/wordduel"
            target="_blank"
            rel="noreferrer"
            className="hover:underline"
          >
            GitHub
          </a>
        </footer>
      </div>

      <AboutDialog
        open={aboutOpen}
        connected={state.connected}
        onClose={() => setAboutOpen(false)}
      />

      {state.snackbar && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div
            className="wd-arcade-panel animate-fade-up flex w-full max-w-md items-center justify-between gap-3 px-4 py-2.5 text-sm"
            style={{
              backgroundColor:
                state.snackbar.tone === 'error'
                  ? 'var(--md-error-container)'
                  : 'var(--md-surface-container-highest)',
              color:
                state.snackbar.tone === 'error'
                  ? 'var(--md-on-error-container)'
                  : 'var(--md-on-surface)',
              border: '2px solid var(--md-outline-variant)',
            }}
          >
            <span>{state.snackbar.message}</span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'DISMISS_SNACKBAR' })}
              aria-label="Dismiss message"
              className="cursor-pointer rounded-md p-1 opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
