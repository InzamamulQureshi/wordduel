export type GameMode = 'elimination' | 'penalty';

export type RoomPhase = 'waiting' | 'playing' | 'over';

export interface PlayerPublic {
  id: string;
  name: string;
  score: number;
  connected: boolean;
}

export interface PlayerScore {
  name: string;
  score: number;
}

export interface WordEntry {
  word: string;
  pts: number;
  playedBy: string;
  playerIndex: number;
  definition: string;
}

export type ErrorCode =
  | 'ROOM_NOT_FOUND'
  | 'ROOM_FULL'
  | 'GAME_ALREADY_STARTED'
  | 'NAME_TAKEN'
  | 'NOT_YOUR_TURN'
  | 'INVALID_WORD'
  | 'VALIDATION_ERROR'
  | 'SESSION_EXPIRED';

export interface GameSnapshot {
  roomCode: string;
  phase: RoomPhase;
  isSolo: boolean;
  mode: GameMode;
  turnSeconds: number;
  turnEndsAt: number | null;
  gameDuration: number;
  gameEndsAt: number | null;
  players: PlayerPublic[];
  currentPlayer: string | null;
  lastWord: string | null;
  lastDefinition: string;
  expectedStart: string | null;
  wordLog: WordEntry[];
  round: number;
  sessionToken: string;
  myPlayerId: string;
}
