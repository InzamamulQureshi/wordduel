import type {
  GameMode,
  GameOverEvent,
  GameSnapshot,
  GameStartEvent,
  PenaltyEvent,
  PlayerPublic,
  RoomCreatedEvent,
  WordAcceptedEvent,
  WordEntry,
} from '@wordduel/shared';

export type Screen = 'lobby' | 'waiting' | 'game' | 'over';

export interface SnackbarState {
  message: string;
  tone: 'error' | 'info' | 'success';
}

export interface GameClientState {
  screen: Screen;
  connected: boolean;
  reconnecting: boolean;
  roomCode: string;
  myPlayerId: string;
  sessionToken: string;
  players: PlayerPublic[];
  currentPlayer: string;
  isSolo: boolean;
  mode: GameMode;
  turnSeconds: number;
  turnEndsAt: number | null;
  gameDuration: number;
  gameEndsAt: number | null;
  round: number;
  wordLog: WordEntry[];
  lastWord: string;
  lastDefinition: string;
  expectedStart: string;
  wordError: string;
  penaltyFlash: string;
  endGameRequestFrom: string | null;
  rematchStatus: 'idle' | 'pending' | 'requested' | 'declined';
  rematchMessage: string;
  gameOverResult: GameOverEvent | null;
  opponentConnectionNotice: string | null;
  snackbar: SnackbarState | null;
  pbScore: number;
  pbChain: number;
  isNewBest: boolean;
}

const PB_SCORE_KEY = 'wordduel_pb_score';
const PB_CHAIN_KEY = 'wordduel_pb_chain';
const SESSION_KEY = 'wordduel_active_session';

export function readPersonalBest(): { pbScore: number; pbChain: number } {
  try {
    return {
      pbScore: Number.parseInt(localStorage.getItem(PB_SCORE_KEY) ?? '0', 10) || 0,
      pbChain: Number.parseInt(localStorage.getItem(PB_CHAIN_KEY) ?? '0', 10) || 0,
    };
  } catch {
    return { pbScore: 0, pbChain: 0 };
  }
}

export function saveActiveSession(roomCode: string, sessionToken: string): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify({ roomCode, sessionToken }));
  } catch {
    // ignore storage errors
  }
}

export function loadActiveSession(): { roomCode: string; sessionToken: string } | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as { roomCode?: string; sessionToken?: string };
    if (parsed.roomCode && parsed.sessionToken) {
      return { roomCode: parsed.roomCode, sessionToken: parsed.sessionToken };
    }
    return null;
  } catch {
    return null;
  }
}

export function clearActiveSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}

export function createInitialGameState(): GameClientState {
  const { pbScore, pbChain } = readPersonalBest();
  return {
    screen: 'lobby',
    connected: false,
    reconnecting: false,
    roomCode: '',
    myPlayerId: '',
    sessionToken: '',
    players: [],
    currentPlayer: '',
    isSolo: false,
    mode: 'elimination',
    turnSeconds: 15,
    turnEndsAt: null,
    gameDuration: 0,
    gameEndsAt: null,
    round: 1,
    wordLog: [],
    lastWord: '',
    lastDefinition: '',
    expectedStart: '',
    wordError: '',
    penaltyFlash: '',
    endGameRequestFrom: null,
    rematchStatus: 'idle',
    rematchMessage: '',
    gameOverResult: null,
    opponentConnectionNotice: null,
    snackbar: null,
    pbScore,
    pbChain,
    isNewBest: false,
  };
}

export type GameAction =
  | { type: 'CONNECTED' }
  | { type: 'DISCONNECTED' }
  | { type: 'ROOM_CREATED'; payload: RoomCreatedEvent }
  | { type: 'GAME_START'; payload: GameStartEvent }
  | { type: 'GAME_SYNC'; payload: GameSnapshot }
  | { type: 'WORD_ACCEPTED'; payload: WordAcceptedEvent }
  | { type: 'WORD_DEFINITION'; word: string; definition: string }
  | { type: 'PENALTY'; payload: PenaltyEvent }
  | { type: 'WORD_ERROR'; message: string }
  | { type: 'CLEAR_PENALTY_FLASH' }
  | { type: 'END_GAME_REQUEST'; from: string }
  | { type: 'END_GAME_DECLINED'; by: string }
  | { type: 'CLEAR_END_REQUEST' }
  | { type: 'REMATCH_PENDING' }
  | { type: 'REMATCH_REQUESTED'; from: string }
  | { type: 'REMATCH_DECLINED'; reason: string }
  | { type: 'PLAYER_CONNECTION'; playerName: string; connected: boolean; graceSeconds: number }
  | { type: 'GAME_OVER'; payload: GameOverEvent }
  | { type: 'SHOW_SNACKBAR'; snackbar: SnackbarState }
  | { type: 'DISMISS_SNACKBAR' }
  | { type: 'RESET_TO_LOBBY' };

export function gameReducer(state: GameClientState, action: GameAction): GameClientState {
  switch (action.type) {
    case 'CONNECTED':
      return { ...state, connected: true, reconnecting: false };

    case 'DISCONNECTED':
      return {
        ...state,
        connected: false,
        reconnecting: state.screen === 'waiting' || state.screen === 'game',
      };

    case 'ROOM_CREATED': {
      const { code, mode, turnSeconds, gameDuration, sessionToken, playerId } = action.payload;
      saveActiveSession(code, sessionToken);
      return {
        ...state,
        screen: 'waiting',
        roomCode: code,
        mode,
        turnSeconds,
        gameDuration,
        sessionToken,
        myPlayerId: playerId,
        isSolo: false,
        snackbar: null,
      };
    }

    case 'GAME_START': {
      const p = action.payload;
      const myPlayerId = p.myPlayerId ?? state.myPlayerId;
      const sessionToken = p.sessionToken ?? state.sessionToken;
      if (sessionToken) saveActiveSession(p.roomCode, sessionToken);
      return {
        ...state,
        screen: 'game',
        roomCode: p.roomCode,
        myPlayerId,
        sessionToken,
        players: p.players,
        currentPlayer: p.currentPlayer,
        isSolo: p.isSolo,
        mode: p.mode,
        turnSeconds: p.turnSeconds,
        turnEndsAt: p.turnEndsAt,
        gameDuration: p.gameDuration,
        gameEndsAt: p.gameEndsAt,
        round: 1,
        wordLog: [],
        lastWord: '',
        lastDefinition: '',
        expectedStart: '',
        wordError: '',
        penaltyFlash: '',
        endGameRequestFrom: null,
        rematchStatus: 'idle',
        rematchMessage: '',
        gameOverResult: null,
        opponentConnectionNotice: null,
        isNewBest: false,
        snackbar: null,
      };
    }

    case 'GAME_SYNC': {
      const s = action.payload;
      saveActiveSession(s.roomCode, s.sessionToken);
      return {
        ...state,
        screen: s.phase === 'waiting' ? 'waiting' : s.phase === 'over' ? 'over' : 'game',
        reconnecting: false,
        roomCode: s.roomCode,
        myPlayerId: s.myPlayerId,
        sessionToken: s.sessionToken,
        players: s.players,
        currentPlayer: s.currentPlayer ?? '',
        isSolo: s.isSolo,
        mode: s.mode,
        turnSeconds: s.turnSeconds,
        turnEndsAt: s.turnEndsAt,
        gameDuration: s.gameDuration,
        gameEndsAt: s.gameEndsAt,
        round: s.round,
        wordLog: s.wordLog,
        lastWord: s.lastWord ?? '',
        lastDefinition: s.lastDefinition,
        expectedStart: s.expectedStart ?? '',
        opponentConnectionNotice: null,
        snackbar: { message: 'Reconnected to match', tone: 'success' },
      };
    }

    case 'WORD_ACCEPTED': {
      const p = action.payload;
      const updatedPlayers = state.players.map((pl) => {
        const match = p.scores.find((s) => s.name === pl.name);
        return match ? { ...pl, score: match.score } : pl;
      });
      const newEntry: WordEntry = {
        word: p.word,
        pts: p.pts,
        playedBy: p.playedBy,
        playerIndex: p.playerIndex,
        definition: p.definition,
      };
      return {
        ...state,
        players: updatedPlayers,
        currentPlayer: p.currentPlayer,
        lastWord: p.word,
        lastDefinition: p.definition,
        expectedStart: p.expectedStart,
        turnEndsAt: p.turnEndsAt,
        gameEndsAt: p.gameEndsAt,
        round: state.round + 1,
        wordLog: [...state.wordLog, newEntry],
        wordError: '',
      };
    }

    case 'WORD_DEFINITION': {
      const updatedLog = state.wordLog.map((entry) =>
        entry.word === action.word ? { ...entry, definition: action.definition } : entry,
      );
      const lastDefinition =
        state.lastWord === action.word ? action.definition : state.lastDefinition;
      return { ...state, wordLog: updatedLog, lastDefinition };
    }

    case 'PENALTY': {
      const p = action.payload;
      const updatedPlayers = state.players.map((pl) => {
        const match = p.scores.find((s) => s.name === pl.name);
        return match ? { ...pl, score: match.score } : pl;
      });
      return {
        ...state,
        players: updatedPlayers,
        currentPlayer: p.currentPlayer,
        lastWord: p.lastWord ?? '',
        lastDefinition: p.definition,
        expectedStart: p.expectedStart ?? '',
        turnEndsAt: p.turnEndsAt,
        gameEndsAt: p.gameEndsAt,
        wordError: '',
        penaltyFlash: `${p.penalisedPlayer}: ${p.reason} (-3 pts)`,
      };
    }

    case 'WORD_ERROR':
      return { ...state, wordError: action.message };

    case 'CLEAR_PENALTY_FLASH':
      return { ...state, penaltyFlash: '' };

    case 'END_GAME_REQUEST':
      return { ...state, endGameRequestFrom: action.from };

    case 'END_GAME_DECLINED':
      return {
        ...state,
        endGameRequestFrom: null,
        snackbar: { message: `${action.by} declined to end early.`, tone: 'info' },
      };

    case 'CLEAR_END_REQUEST':
      return { ...state, endGameRequestFrom: null };

    case 'REMATCH_PENDING':
      return {
        ...state,
        rematchStatus: 'pending',
        rematchMessage: 'Waiting for opponent to accept...',
      };

    case 'REMATCH_REQUESTED':
      return {
        ...state,
        rematchStatus: 'requested',
        rematchMessage: `${action.from} wants a rematch!`,
      };

    case 'REMATCH_DECLINED':
      clearActiveSession();
      return {
        ...state,
        rematchStatus: 'declined',
        rematchMessage: action.reason || 'Opponent left the room.',
      };

    case 'PLAYER_CONNECTION': {
      const updatedPlayers = state.players.map((pl) =>
        pl.name === action.playerName ? { ...pl, connected: action.connected } : pl,
      );
      return {
        ...state,
        players: updatedPlayers,
        opponentConnectionNotice: action.connected
          ? null
          : `${action.playerName} disconnected — waiting up to ${action.graceSeconds}s to reconnect...`,
      };
    }

    case 'GAME_OVER': {
      const p = action.payload;
      let pbScore = state.pbScore;
      let pbChain = state.pbChain;
      let isNewBest = false;

      if (p.isSolo) {
        const myScore = p.scores[0]?.score ?? state.players[0]?.score ?? 0;
        const chainLen = state.wordLog.length;
        if (myScore > pbScore) {
          pbScore = myScore;
          isNewBest = true;
          try {
            localStorage.setItem(PB_SCORE_KEY, String(pbScore));
          } catch {
            // ignore
          }
        }
        if (chainLen > pbChain) {
          pbChain = chainLen;
          isNewBest = true;
          try {
            localStorage.setItem(PB_CHAIN_KEY, String(pbChain));
          } catch {
            // ignore
          }
        }
      }

      if (p.reason.startsWith('Opponent')) {
        clearActiveSession();
      }

      return {
        ...state,
        screen: 'over',
        endGameRequestFrom: null,
        opponentConnectionNotice: null,
        gameOverResult: p,
        pbScore,
        pbChain,
        isNewBest,
      };
    }

    case 'SHOW_SNACKBAR':
      return { ...state, snackbar: action.snackbar };

    case 'DISMISS_SNACKBAR':
      return { ...state, snackbar: null };

    case 'RESET_TO_LOBBY': {
      clearActiveSession();
      const { pbScore, pbChain } = readPersonalBest();
      return {
        ...createInitialGameState(),
        connected: state.connected,
        pbScore,
        pbChain,
      };
    }

    default:
      return state;
  }
}
