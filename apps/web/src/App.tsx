import { Volume2, VolumeX, WifiOff, X } from 'lucide-react';
import { useCallback, useEffect, useMemo, useReducer, useRef, useState } from 'react';
import { AboutDialog } from './components/AboutDialog';
import { RulesPanel } from './components/RulesPanel';
import { useSocket } from './hooks/useSocket';
import { useSound } from './hooks/useSound';
import { GameScreen } from './screens/GameScreen';
import { LobbyScreen } from './screens/LobbyScreen';
import { OverScreen } from './screens/OverScreen';
import { WaitingScreen } from './screens/WaitingScreen';
import { createInitialGameState, gameReducer } from './store/gameStore';
import { ARCADE_PALETTES, DEFAULT_PALETTE_ID, applyArcadePalette } from './theme/materialYou';

const PALETTE_KEY = 'wordduel_arcade_palette';

function padScore(value: number, digits = 5): string {
  return String(Math.max(0, value)).padStart(digits, '0');
}

export function App() {
  const [state, dispatch] = useReducer(gameReducer, undefined, createInitialGameState);
  const sound = useSound();
  const lastOverResultRef = useRef<typeof state.gameOverResult>(null);

  const [paletteId, setPaletteId] = useState<string>(() => {
    try {
      const saved = localStorage.getItem(PALETTE_KEY);
      if (saved && ARCADE_PALETTES.some((p) => p.id === saved)) return saved;
    } catch {
      // ignore
    }
    return DEFAULT_PALETTE_ID;
  });

  const [paletteOpen, setPaletteOpen] = useState(false);
  const [aboutOpen, setAboutOpen] = useState(false);
  const [rulesOpen, setRulesOpen] = useState(false);

  const initialRoomCode = useMemo(() => {
    const params = new URLSearchParams(window.location.search);
    const code = (params.get('room') ?? '')
      .trim()
      .toUpperCase()
      .replace(/[^A-Z0-9]/g, '');
    return /^[A-Z0-9]{5}$/.test(code) ? code : '';
  }, []);

  useEffect(() => {
    applyArcadePalette(paletteId);
    try {
      localStorage.setItem(PALETTE_KEY, paletteId);
    } catch {
      // ignore
    }
  }, [paletteId]);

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

  useEffect(() => {
    if (!state.snackbar) return;
    const id = window.setTimeout(() => dispatch({ type: 'DISMISS_SNACKBAR' }), 4000);
    return () => window.clearTimeout(id);
  }, [state.snackbar]);

  // Close rules view when a match actually begins
  useEffect(() => {
    if (state.screen === 'game') setRulesOpen(false);
  }, [state.screen]);

  const actions = useSocket({
    dispatch,
    onAccepted: sound.playAccepted,
    onPenalty: sound.playPenalty,
  });

  const clearPenaltyFlash = useCallback(() => {
    dispatch({ type: 'CLEAR_PENALTY_FLASH' });
  }, []);

  const isGame = state.screen === 'game' && !rulesOpen;
  const p1 = state.players[0];
  const p2 = state.players[1];

  return (
    <div className="wd-starfield flex min-h-screen flex-col overflow-x-clip">
      {/* Classic Coin-Op Top HUD Strip */}
      <header
        className="w-full px-4 py-3 sm:px-8"
        style={{
          backgroundColor: 'color-mix(in srgb, var(--md-surface-container) 72%, transparent)',
        }}
      >
        <div className="mx-auto flex w-full max-w-5xl items-center justify-between gap-2 text-sm uppercase tracking-wider">
          {isGame ? (
            <>
              <div className="min-w-0">
                <div className="truncate text-xs" style={{ color: 'var(--md-primary)' }}>
                  {state.isSolo ? 'SCORE' : (p1?.name ?? 'P1')}
                </div>
                <div className="text-lg leading-none sm:text-xl">{padScore(p1?.score ?? 0)}</div>
              </div>
              <div className="text-center">
                <div className="text-xs" style={{ color: 'var(--md-on-surface-variant)' }}>
                  {state.isSolo ? 'CHAIN' : 'RND'}
                </div>
                <div className="text-lg leading-none sm:text-xl" style={{ color: 'var(--wd-hi)' }}>
                  {padScore(state.round, 2)}
                </div>
              </div>
              <div className="min-w-0 text-right">
                <div className="truncate text-xs" style={{ color: 'var(--md-tertiary)' }}>
                  {state.isSolo ? 'HI-SCORE' : (p2?.name ?? 'P2')}
                </div>
                <div className="text-lg leading-none sm:text-xl">
                  {padScore(state.isSolo ? state.pbScore : (p2?.score ?? 0))}
                </div>
              </div>
            </>
          ) : (
            <>
              <div className="flex min-w-0 items-center gap-3">
                <button
                  type="button"
                  onClick={() => setRulesOpen(false)}
                  className="cursor-pointer truncate text-lg leading-none tracking-[0.14em] uppercase sm:text-xl"
                  style={{ color: 'var(--md-primary)' }}
                >
                  WordDuel
                </button>
                <span className="hidden text-sm sm:inline" style={{ color: 'var(--wd-hi)' }}>
                  HI {padScore(state.pbScore)}
                </span>
              </div>

              <nav className="flex shrink-0 items-center gap-3 text-xs sm:gap-4 sm:text-sm">
                <button
                  type="button"
                  onClick={() => setRulesOpen((o) => !o)}
                  className="cursor-pointer uppercase hover:opacity-100"
                  style={{
                    color: rulesOpen ? 'var(--wd-hi)' : 'var(--md-on-surface-variant)',
                    textDecoration: rulesOpen ? 'underline' : 'none',
                  }}
                >
                  Rules
                </button>
                <button
                  type="button"
                  onClick={() => setPaletteOpen((o) => !o)}
                  className="cursor-pointer uppercase hover:opacity-100"
                  style={{
                    color: paletteOpen ? 'var(--wd-hi)' : 'var(--md-on-surface-variant)',
                    textDecoration: paletteOpen ? 'underline' : 'none',
                  }}
                >
                  Theme
                </button>
                <button
                  type="button"
                  onClick={sound.toggleMute}
                  aria-label={sound.muted ? 'Unmute sounds' : 'Mute sounds'}
                  className="inline-flex cursor-pointer items-center gap-1 uppercase opacity-85 hover:opacity-100"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  {sound.muted ? <VolumeX className="h-4 w-4" /> : <Volume2 className="h-4 w-4" />}
                </button>
                <button
                  type="button"
                  onClick={() => setAboutOpen(true)}
                  className="cursor-pointer uppercase opacity-85 hover:opacity-100"
                  style={{ color: 'var(--md-on-surface-variant)' }}
                >
                  About
                </button>
              </nav>
            </>
          )}
        </div>
      </header>

      <div className="wd-checker w-full" />

      {/* Collapsible Arcade Palette Strip */}
      <div className={`wd-collapse w-full ${paletteOpen ? 'open' : ''}`}>
        <div>
          <div
            className="px-4 py-3"
            style={{
              backgroundColor: 'var(--md-surface-container)',
              borderBottom: '2px solid var(--md-outline-variant)',
            }}
          >
            <div className="mx-auto flex w-full max-w-5xl flex-wrap items-center justify-center gap-2 sm:gap-3">
              {ARCADE_PALETTES.map((pal) => {
                const selected = pal.id === paletteId;
                return (
                  <button
                    key={pal.id}
                    type="button"
                    onClick={() => setPaletteId(pal.id)}
                    className="wd-arc-btn inline-flex cursor-pointer items-center gap-2 px-3 py-1.5 text-sm uppercase tracking-wider"
                    style={{
                      backgroundColor: selected
                        ? 'var(--md-primary)'
                        : 'var(--md-surface-container-highest)',
                      color: selected ? 'var(--md-on-primary)' : 'var(--md-on-surface)',
                    }}
                  >
                    <span
                      className="h-3 w-3 rounded-[2px]"
                      style={{
                        backgroundColor: pal.swatch,
                        border: '1px solid rgba(255,255,255,0.45)',
                      }}
                    />
                    {pal.name}
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </div>

      {/* Offline / Reconnecting Banner */}
      {!state.connected && (
        <div
          className="flex items-center justify-center gap-2 px-4 py-2 text-sm uppercase tracking-wider"
          style={{
            backgroundColor: 'var(--md-error-container)',
            color: 'var(--md-on-error-container)',
            borderBottom: '2px solid var(--wd-danger)',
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

      {/* Open CRT Playfield */}
      <main
        key={rulesOpen ? 'rules' : state.screen}
        className="animate-fade-up mx-auto flex w-full max-w-4xl flex-1 flex-col justify-center px-5 py-8 sm:px-8 sm:py-10"
      >
        {rulesOpen ? (
          <RulesPanel onBack={() => setRulesOpen(false)} />
        ) : state.screen === 'lobby' ? (
          <LobbyScreen
            connected={state.connected}
            pbScore={state.pbScore}
            pbChain={state.pbChain}
            initialRoomCode={initialRoomCode}
            onOpenRules={() => setRulesOpen(true)}
            onStartSolo={actions.startSolo}
            onCreateRoom={actions.createRoom}
            onJoinRoom={actions.joinRoom}
          />
        ) : state.screen === 'waiting' ? (
          <WaitingScreen
            roomCode={state.roomCode}
            mode={state.mode}
            turnSeconds={state.turnSeconds}
            gameDuration={state.gameDuration}
            onCancel={actions.leaveRoom}
          />
        ) : state.screen === 'game' ? (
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
        ) : (
          <OverScreen
            state={state}
            onRematch={actions.requestRematch}
            onMainMenu={actions.leaveRoom}
          />
        )}
      </main>

      {/* Quiet Coin-Op Footer */}
      <footer
        className="px-4 py-3 text-center text-xs uppercase tracking-widest opacity-60"
        style={{ color: 'var(--md-on-surface-variant)' }}
      >
        WordDuel v{__APP_VERSION__}
        {state.screen === 'lobby' && !rulesOpen ? ' • © 2026 Inzamamul Qureshi' : ''}
      </footer>

      <AboutDialog
        open={aboutOpen}
        connected={state.connected}
        onClose={() => setAboutOpen(false)}
      />

      {state.snackbar && (
        <div className="fixed inset-x-0 bottom-5 z-50 flex justify-center px-4">
          <div
            className="animate-fade-up flex w-full max-w-md items-center justify-between gap-3 rounded-sm px-4 py-2.5 text-sm uppercase tracking-wider"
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
              boxShadow: '0 4px 0 var(--wd-shadow)',
            }}
          >
            <span>{state.snackbar.message}</span>
            <button
              type="button"
              onClick={() => dispatch({ type: 'DISMISS_SNACKBAR' })}
              aria-label="Dismiss message"
              className="cursor-pointer p-1 opacity-75 hover:opacity-100"
            >
              <X className="h-4 w-4" />
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
