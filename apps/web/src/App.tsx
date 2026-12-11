import { Info, Moon, Palette, Sun, Swords, Volume2, VolumeX, WifiOff, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useReducer, useState } from 'react';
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
    const code = (params.get('room') ?? '').trim().toUpperCase();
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
    onGameOver: sound.playGameOver,
  });

  const clearPenaltyFlash = useCallback(() => {
    dispatch({ type: 'CLEAR_PENALTY_FLASH' });
  }, []);

  return (
    <div
      className="flex min-h-screen flex-col overflow-x-clip px-3 pb-10 pt-3 sm:px-6 sm:pt-6 lg:px-8"
      style={{
        backgroundImage:
          'radial-gradient(circle at 15% 10%, color-mix(in srgb, var(--md-primary) 10%, transparent) 0%, transparent 45%), radial-gradient(circle at 85% 90%, color-mix(in srgb, var(--md-tertiary) 10%, transparent) 0%, transparent 45%)',
      }}
    >
      <div
        className={`mx-auto w-full ${
          state.screen === 'game' || state.screen === 'over' ? 'max-w-4xl' : 'max-w-3xl'
        }`}
      >
        {/* Material You Top App Bar */}
        <header className="mb-4 flex items-center justify-between gap-2 sm:mb-5 sm:gap-3">
          <div className="flex min-w-0 items-center gap-2 sm:gap-2.5">
            <div
              className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl sm:h-10 sm:w-10 sm:rounded-2xl"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-on-primary-container)',
              }}
            >
              <Swords className="h-4 w-4 sm:h-5 sm:w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-1.5 sm:gap-2">
                <h1 className="truncate text-base font-extrabold tracking-tight sm:text-lg">
                  WordDuel
                </h1>
                <span
                  className="shrink-0 rounded-full px-1.5 py-0.5 text-[9px] font-bold tracking-wider uppercase sm:px-2 sm:text-[10px]"
                  style={{
                    backgroundColor: 'var(--md-tertiary-container)',
                    color: 'var(--md-on-tertiary-container)',
                  }}
                >
                  Beta
                </span>
              </div>
              <p
                className="hidden truncate text-xs sm:block"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Real-Time Word Chain
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1 sm:gap-1.5">
            {/* About Button */}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              aria-label="About WordDuel"
              className="inline-flex h-8 cursor-pointer items-center justify-center gap-1.5 rounded-full px-2.5 text-xs font-semibold transition-colors sm:h-9 sm:px-3"
              style={{
                backgroundColor: aboutOpen
                  ? 'var(--md-primary-container)'
                  : 'var(--md-secondary-container)',
                color: aboutOpen
                  ? 'var(--md-on-primary-container)'
                  : 'var(--md-on-secondary-container)',
              }}
            >
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden min-[400px]:inline">About</span>
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={sound.toggleMute}
              aria-label={sound.muted ? 'Unmute sounds' : 'Mute sounds'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9"
              style={{
                backgroundColor: 'var(--md-surface-container-high)',
                color: 'var(--md-on-surface)',
              }}
            >
              {sound.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {/* Theme Seed Picker Toggle */}
            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              aria-label="Choose Material You palette"
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9"
              style={{
                backgroundColor: paletteOpen
                  ? 'var(--md-primary-container)'
                  : 'var(--md-surface-container-high)',
                color: paletteOpen ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
              }}
            >
              <Palette className="h-4 w-4" />
            </button>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="flex h-8 w-8 cursor-pointer items-center justify-center rounded-full transition-colors sm:h-9 sm:w-9"
              style={{
                backgroundColor: 'var(--md-surface-container-high)',
                color: 'var(--md-on-surface)',
              }}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Material You Dynamic Color Picker Tray */}
        {paletteOpen && (
          <div
            className="animate-fade-up mb-4 flex items-center justify-between gap-3 rounded-3xl px-4 py-3"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <span
              className="text-xs font-semibold"
              style={{ color: 'var(--md-on-surface-variant)' }}
            >
              Material You Seed
            </span>
            <div className="flex items-center gap-2">
              {MATERIAL_YOU_SEEDS.map((seed) => {
                const selected = seed.hex === seedHex;
                return (
                  <button
                    key={seed.hex}
                    type="button"
                    title={seed.name}
                    aria-label={`${seed.name} theme`}
                    onClick={() => setSeedHex(seed.hex)}
                    className="h-6 w-6 cursor-pointer rounded-full transition-transform active:scale-90"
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
        )}

        {/* Offline / Reconnecting Banner (shown only when disconnected) */}
        {!state.connected && (
          <div
            className="animate-fade-up mb-4 flex items-center justify-center gap-2 rounded-2xl px-4 py-2 text-xs font-semibold"
            style={{
              backgroundColor: 'var(--md-error-container)',
              color: 'var(--md-on-error-container)',
            }}
          >
            <WifiOff className="h-3.5 w-3.5" />
            <span>
              {state.reconnecting
                ? 'Connection lost — reconnecting to your match...'
                : 'Connecting to game server...'}
            </span>
          </div>
        )}

        {/* Active Screen */}
        <main>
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
      </div>

      {/* About Dialog */}
      <AboutDialog
        open={aboutOpen}
        connected={state.connected}
        onClose={() => setAboutOpen(false)}
      />

      {/* Material 3 Snackbar */}
      {state.snackbar && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div
            className="animate-fade-up flex w-full max-w-md items-center justify-between gap-3 rounded-2xl px-4 py-3 text-sm font-medium shadow-xl"
            style={{
              backgroundColor:
                state.snackbar.tone === 'error'
                  ? 'var(--md-error-container)'
                  : 'var(--md-surface-container-highest)',
              color:
                state.snackbar.tone === 'error'
                  ? 'var(--md-on-error-container)'
                  : 'var(--md-on-surface)',
              border: '1px solid var(--md-outline-variant)',
            }}
          >
            <span>{state.snackbar.message}</span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'DISMISS_SNACKBAR' })}
              aria-label="Dismiss message"
              className="cursor-pointer rounded-full p-1 opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
