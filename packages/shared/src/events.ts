import { z } from 'zod';
import type { ErrorCode, GameMode, GameSnapshot, PlayerPublic, PlayerScore } from './types.js';

export const GameModeSchema = z.enum(['elimination', 'penalty']);

export const PlayerNameSchema = z
  .string()
  .trim()
  .min(1, 'Enter your name')
  .max(16, 'Name must be 16 characters or fewer');

export const RoomCodeSchema = z
  .string()
  .trim()
  .toUpperCase()
  .regex(/^[A-Z0-9]{5}$/, 'Enter the 5-character room code');

export const StartSoloSchema = z.object({
  name: z
    .string()
    .trim()
    .max(16, 'Name must be 16 characters or fewer')
    .transform((val) => (val.length > 0 ? val : 'Player')),
  turnSeconds: z.number().int().min(0).max(60).default(15),
  mode: GameModeSchema.default('elimination'),
});

export const CreateRoomSchema = z.object({
  name: PlayerNameSchema,
  turnSeconds: z.number().int().min(0).max(60).default(15),
  gameDuration: z
    .number()
    .int()
    .refine((n) => n === 0 || (n >= 30 && n <= 3600), {
      message: 'Game duration must be 0 (no limit) or between 30 and 3600 seconds',
    })
    .default(300),
  mode: GameModeSchema.default('elimination'),
});

export const JoinRoomSchema = z.object({
  name: PlayerNameSchema,
  code: RoomCodeSchema,
});

export const SubmitWordSchema = z.object({
  word: z.string().trim().min(1).max(30),
});

export const ReconnectSessionSchema = z.object({
  roomCode: RoomCodeSchema,
  sessionToken: z.string().min(8).max(128),
});

export type StartSoloPayload = z.infer<typeof StartSoloSchema>;
export type CreateRoomPayload = z.infer<typeof CreateRoomSchema>;
export type JoinRoomPayload = z.infer<typeof JoinRoomSchema>;
export type SubmitWordPayload = z.infer<typeof SubmitWordSchema>;
export type ReconnectSessionPayload = z.infer<typeof ReconnectSessionSchema>;

export interface RoomCreatedEvent {
  code: string;
  mode: GameMode;
  turnSeconds: number;
  gameDuration: number;
  sessionToken: string;
  playerId: string;
}

export interface GameStartEvent {
  roomCode: string;
  players: PlayerPublic[];
  currentPlayer: string;
  mode: GameMode;
  turnSeconds: number;
  turnEndsAt: number | null;
  gameDuration: number;
  gameEndsAt: number | null;
  isSolo: boolean;
  sessionToken?: string;
  myPlayerId?: string;
}

export interface WordAcceptedEvent {
  word: string;
  definition: string;
  pts: number;
  playedBy: string;
  playerIndex: number;
  scores: PlayerScore[];
  currentPlayer: string;
  expectedStart: string;
  turnEndsAt: number | null;
  gameEndsAt: number | null;
  isSolo: boolean;
}

export interface WordDefinitionEvent {
  word: string;
  definition: string;
}

export interface PenaltyEvent {
  penalisedPlayer: string;
  reason: string;
  scores: PlayerScore[];
  currentPlayer: string;
  lastWord: string | null;
  definition: string;
  expectedStart: string | null;
  turnEndsAt: number | null;
  gameEndsAt: number | null;
  isSolo: boolean;
}

export interface GameOverEvent {
  reason: string;
  winner: string | null;
  draw: boolean;
  isSolo: boolean;
  scores: PlayerScore[];
}

export interface ActionErrorEvent {
  code: ErrorCode;
  message: string;
}

export interface PlayerConnectionChangedEvent {
  playerName: string;
  connected: boolean;
  graceSeconds: number;
}

export interface ClientToServerEvents {
  startSolo: (payload: StartSoloPayload) => void;
  createRoom: (payload: CreateRoomPayload) => void;
  joinRoom: (payload: JoinRoomPayload) => void;
  submitWord: (payload: SubmitWordPayload) => void;
  giveUp: () => void;
  requestEndGame: () => void;
  acceptEndGame: () => void;
  declineEndGame: () => void;
  requestRematch: () => void;
  reconnectSession: (payload: ReconnectSessionPayload) => void;
  leaveRoom: () => void;
}

export interface ServerToClientEvents {
  roomCreated: (payload: RoomCreatedEvent) => void;
  gameStart: (payload: GameStartEvent) => void;
  gameSync: (payload: GameSnapshot) => void;
  wordAccepted: (payload: WordAcceptedEvent) => void;
  wordDefinition: (payload: WordDefinitionEvent) => void;
  penalty: (payload: PenaltyEvent) => void;
  wordError: (message: string) => void;
  endGameRequest: (payload: { from: string }) => void;
  endGameDeclined: (payload: { by: string }) => void;
  rematchRequested: (payload: { from: string }) => void;
  rematchPending: () => void;
  rematchDeclined: (payload: { reason: string }) => void;
  playerConnectionChanged: (payload: PlayerConnectionChangedEvent) => void;
  gameOver: (payload: GameOverEvent) => void;
  actionError: (payload: ActionErrorEvent) => void;
}
