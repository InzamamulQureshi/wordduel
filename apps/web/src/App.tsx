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

  // Play win fanfare ONLY when you actually won (or hit a new solo PB)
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
    <div className="wd-ambient-bg relative flex min-h-screen flex-col overflow-x-clip px-3 pb-8 pt-3 sm:px-6 sm:pt-5 lg:px-10 xl:px-14">
      <div aria-hidden="true" className="wd-scan-beam" />

      <div className="relative z-10 mx-auto flex w-full max-w-[1440px] flex-1 flex-col">
        {/* Retro Arcade × Material You Top Header */}
        <header className="mb-4 flex items-center justify-between gap-2 sm:mb-5 sm:gap-4">
          <div className="flex min-w-0 items-center gap-2.5 sm:gap-3">
            <div
              className="wd-arcade-panel flex h-10 w-10 shrink-0 items-center justify-center rounded-xl sm:h-11 sm:w-11"
              style={{
                backgroundColor: 'var(--md-primary-container)',
                color: 'var(--md-on-primary-container)',
                border: '2px solid var(--md-primary)',
              }}
            >
              <Swords className="h-5 w-5" />
            </div>
            <div className="min-w-0">
              <div className="flex items-center gap-2">
                <h1
                  className="truncate text-lg font-bold tracking-wider uppercase sm:text-2xl"
                  style={{
                    textShadow: '0 0 18px color-mix(in srgb, var(--md-primary) 40%, transparent)',
                  }}
                >
                  WordDuel
                </h1>
                <span
                  className="shrink-0 rounded-md px-1.5 py-0.5 text-[10px] font-bold tracking-widest uppercase sm:px-2"
                  style={{
                    backgroundColor: 'var(--wd-warn)',
                    color: '#1c1917',
                  }}
                >
                  Beta
                </span>
              </div>
              <p
                className="hidden items-center gap-2 truncate text-xs uppercase tracking-widest sm:flex"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                <span
                  className={`inline-block h-2 w-2 rounded-xs ${state.connected ? 'animate-arcade-blink' : ''}`}
                  style={{
                    backgroundColor: state.connected ? 'var(--wd-go)' : 'var(--wd-danger)',
                  }}
                />
                {state.connected ? 'Arcade Online • Word Chain' : 'Connecting...'}
              </p>
            </div>
          </div>

          <div className="flex shrink-0 items-center gap-1.5 sm:gap-2">
            {/* About Button */}
            <button
              type="button"
              onClick={() => setAboutOpen(true)}
              aria-label="About WordDuel"
              className="wd-arcade-btn inline-flex h-9 cursor-pointer items-center justify-center gap-1.5 rounded-xl px-2.5 text-xs font-bold uppercase tracking-wider sm:px-3.5"
              style={{
                backgroundColor: aboutOpen
                  ? 'var(--md-primary-container)'
                  : 'var(--md-secondary-container)',
                color: aboutOpen
                  ? 'var(--md-on-primary-container)'
                  : 'var(--md-on-secondary-container)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <Info className="h-3.5 w-3.5 shrink-0" />
              <span className="hidden min-[420px]:inline">About</span>
            </button>

            {/* Sound Toggle */}
            <button
              type="button"
              onClick={sound.toggleMute}
              aria-label={sound.muted ? 'Unmute sounds' : 'Mute sounds'}
              className="wd-arcade-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--md-surface-container-high)',
                color: 'var(--md-on-surface)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              {sound.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
            </button>

            {/* Theme Seed Picker Toggle */}
            <button
              type="button"
              onClick={() => setPaletteOpen((o) => !o)}
              aria-label="Choose Material You palette"
              className="wd-arcade-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
              style={{
                backgroundColor: paletteOpen
                  ? 'var(--md-primary-container)'
                  : 'var(--md-surface-container-high)',
                color: paletteOpen ? 'var(--md-on-primary-container)' : 'var(--md-on-surface)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              <Palette className="h-4 w-4" />
            </button>

            {/* Light / Dark Toggle */}
            <button
              type="button"
              onClick={() => setIsDark((d) => !d)}
              aria-label={isDark ? 'Switch to light mode' : 'Switch to dark mode'}
              className="wd-arcade-btn flex h-9 w-9 cursor-pointer items-center justify-center rounded-xl"
              style={{
                backgroundColor: 'var(--md-surface-container-high)',
                color: 'var(--md-on-surface)',
                border: '1px solid var(--md-outline-variant)',
              }}
            >
              {isDark ? <Sun className="h-4 w-4" /> : <Moon className="h-4 w-4" />}
            </button>
          </div>
        </header>

        {/* Material You Dynamic Color Picker Tray (smooth collapse) */}
        <div className={`wd-collapse ${paletteOpen ? 'open mb-4' : ''}`}>
          <div>
            <div
              className="wd-arcade-panel flex items-center justify-between gap-3 px-4 py-3"
              style={{
                backgroundColor: 'var(--md-surface-container)',
                border: '2px solid var(--md-outline-variant)',
              }}
            >
              <span
                className="text-xs font-bold tracking-wider uppercase"
                style={{ color: 'var(--md-on-surface-variant)' }}
              >
                Material You Seed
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
            className="wd-arcade-panel animate-fade-up mb-4 flex items-center justify-center gap-2 px-4 py-2 text-xs font-bold uppercase tracking-wider"
            style={{
              backgroundColor: 'var(--md-error-container)',
              color: 'var(--md-on-error-container)',
              border: '2px solid var(--wd-danger)',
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

        {/* Active Screen — vertically & horizontally balanced across all viewports */}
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

        {/* Minimal Arcade Footer */}
        <footer
          className="mt-6 flex flex-wrap items-center justify-between gap-2 border-t pt-3 text-[11px] uppercase tracking-widest opacity-65"
          style={{
            borderColor: 'var(--md-outline-variant)',
            color: 'var(--md-on-surface-variant)',
          }}
        >
          <span>WordDuel v{__APP_VERSION__} • Material You Arcade</span>
          <span className="animate-arcade-blink" style={{ color: 'var(--wd-warn)' }}>
            Insert word to play
          </span>
        </footer>
      </div>

      {/* About Dialog */}
      <AboutDialog
        open={aboutOpen}
        connected={state.connected}
        onClose={() => setAboutOpen(false)}
      />

      {/* Material 3 Arcade Snackbar */}
      {state.snackbar && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div
            className="wd-arcade-panel animate-fade-up flex w-full max-w-md items-center justify-between gap-3 px-4 py-3 text-sm font-semibold"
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
              className="cursor-pointer rounded-lg p-1 opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
