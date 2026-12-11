import { randomUUID } from 'node:crypto';
import type { GameMode, GameSnapshot, PlayerPublic, RoomPhase, WordEntry } from '@wordduel/shared';

export interface PlayerState {
  id: string;
  socketId: string | null;
  sessionToken: string;
  name: string;
  score: number;
  connected: boolean;
  disconnectTimer: ReturnType<typeof setTimeout> | null;
}

export interface RoomState {
  code: string;
  phase: RoomPhase;
  isSolo: boolean;
  mode: GameMode;
  turnSeconds: number;
  turnEndsAt: number | null;
  gameDuration: number;
  gameEndsAt: number | null;
  players: PlayerState[];
  usedWords: Set<string>;
  wordLog: WordEntry[];
  lastWord: string | null;
  lastDefinition: string;
  expectedStart: string | null;
  currentPlayer: string | null;
  round: number;
  timerRef: ReturnType<typeof setTimeout> | null;
  gameClockRef: ReturnType<typeof setTimeout> | null;
  endVotes: Set<string>;
  rematchVotes: Set<string>;
}

const CODE_ALPHABET = 'ABCDEFGHJKLMNPQRSTUVWXYZ23456789';

export class RoomManager {
  private readonly rooms = new Map<string, RoomState>();
  private readonly socketToPlayer = new Map<string, { code: string; playerId: string }>();

  getRoom(code: string): RoomState | undefined {
    return this.rooms.get(code.toUpperCase());
  }

  getBySocket(socketId: string): { room: RoomState; player: PlayerState } | undefined {
    const ref = this.socketToPlayer.get(socketId);
    if (!ref) return undefined;
    const room = this.rooms.get(ref.code);
    if (!room) {
      this.socketToPlayer.delete(socketId);
      return undefined;
    }
    const player = room.players.find((p) => p.id === ref.playerId);
    if (!player) return undefined;
    return { room, player };
  }

  createRoomState(params: {
    socketId: string;
    name: string;
    isSolo: boolean;
    mode: GameMode;
    turnSeconds: number;
    gameDuration: number;
  }): { room: RoomState; player: PlayerState } {
    const code = this.generateUniqueCode();
    const player = this.createPlayer(params.socketId, params.name);
    const room: RoomState = {
      code,
      phase: params.isSolo ? 'playing' : 'waiting',
      isSolo: params.isSolo,
      mode: params.mode,
      turnSeconds: params.turnSeconds,
      turnEndsAt: null,
      gameDuration: params.gameDuration,
      gameEndsAt: null,
      players: [player],
      usedWords: new Set(),
      wordLog: [],
      lastWord: null,
      lastDefinition: '',
      expectedStart: null,
      currentPlayer: params.isSolo ? player.id : null,
      round: 1,
      timerRef: null,
      gameClockRef: null,
      endVotes: new Set(),
      rematchVotes: new Set(),
    };
    this.rooms.set(code, room);
    this.socketToPlayer.set(params.socketId, { code, playerId: player.id });
    return { room, player };
  }

  addPlayerToRoom(room: RoomState, socketId: string, name: string): PlayerState {
    const player = this.createPlayer(socketId, name);
    room.players.push(player);
    this.socketToPlayer.set(socketId, { code: room.code, playerId: player.id });
    return player;
  }

  bindSocket(room: RoomState, player: PlayerState, newSocketId: string): void {
    if (player.socketId) {
      this.socketToPlayer.delete(player.socketId);
    }
    if (player.disconnectTimer) {
      clearTimeout(player.disconnectTimer);
      player.disconnectTimer = null;
    }
    player.socketId = newSocketId;
    player.connected = true;
    this.socketToPlayer.set(newSocketId, { code: room.code, playerId: player.id });
  }

  unbindSocket(socketId: string): void {
    this.socketToPlayer.delete(socketId);
  }

  resetRoomForMatch(room: RoomState): void {
    this.clearTimers(room);
    room.phase = 'playing';
    room.usedWords.clear();
    room.wordLog = [];
    room.lastWord = null;
    room.lastDefinition = '';
    room.expectedStart = null;
    room.round = 1;
    room.turnEndsAt = null;
    room.gameEndsAt = null;
    room.endVotes.clear();
    room.rematchVotes.clear();
    for (const player of room.players) {
      player.score = 0;
    }
    room.currentPlayer = room.players[0]?.id ?? null;
  }

  clearTimers(room: RoomState): void {
    if (room.timerRef) {
      clearTimeout(room.timerRef);
      room.timerRef = null;
    }
    if (room.gameClockRef) {
      clearTimeout(room.gameClockRef);
      room.gameClockRef = null;
    }
  }

  deleteRoom(code: string): void {
    const room = this.rooms.get(code);
    if (!room) return;
    this.clearTimers(room);
    for (const player of room.players) {
      if (player.disconnectTimer) {
        clearTimeout(player.disconnectTimer);
        player.disconnectTimer = null;
      }
      if (player.socketId) {
        this.socketToPlayer.delete(player.socketId);
      }
    }
    this.rooms.delete(code);
  }

  toPublicPlayers(room: RoomState): PlayerPublic[] {
    return room.players.map((p) => ({
      id: p.id,
      name: p.name,
      score: p.score,
      connected: p.connected,
    }));
  }

  toSnapshot(room: RoomState, player: PlayerState): GameSnapshot {
    return {
      roomCode: room.code,
      phase: room.phase,
      isSolo: room.isSolo,
      mode: room.mode,
      turnSeconds: room.turnSeconds,
      turnEndsAt: room.turnEndsAt,
      gameDuration: room.gameDuration,
      gameEndsAt: room.gameEndsAt,
      players: this.toPublicPlayers(room),
      currentPlayer: room.currentPlayer,
      lastWord: room.lastWord,
      lastDefinition: room.lastDefinition,
      expectedStart: room.expectedStart,
      wordLog: room.wordLog,
      round: room.round,
      sessionToken: player.sessionToken,
      myPlayerId: player.id,
    };
  }

  get roomCount(): number {
    return this.rooms.size;
  }

  disposeAll(): void {
    for (const code of Array.from(this.rooms.keys())) {
      this.deleteRoom(code);
    }
  }

  private createPlayer(socketId: string, name: string): PlayerState {
    return {
      id: randomUUID(),
      socketId,
      sessionToken: randomUUID(),
      name,
      score: 0,
      connected: true,
      disconnectTimer: null,
    };
  }

  private generateUniqueCode(): string {
    let code = '';
    do {
      code = '';
      for (let i = 0; i < 5; i++) {
        const idx = Math.floor(Math.random() * CODE_ALPHABET.length);
        code += CODE_ALPHABET[idx];
      }
    } while (this.rooms.has(code));
    return code;
  }
}
