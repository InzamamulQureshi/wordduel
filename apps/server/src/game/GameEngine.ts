import {
  type ClientToServerEvents,
  type CreateRoomPayload,
  type JoinRoomPayload,
  PENALTY_POINTS,
  type ReconnectSessionPayload,
  type ServerToClientEvents,
  type StartSoloPayload,
  type SubmitWordPayload,
  isAlphabeticWord,
  normalizeWord,
  sanitizePlayerName,
  scoreWord,
} from '@wordduel/shared';
import type { Server, Socket } from 'socket.io';
import type { DefinitionService } from '../dictionary/definitions.js';
import type { WordDictionary } from '../dictionary/wordList.js';
import { type PlayerState, RoomManager, type RoomState } from './RoomManager.js';

export type TypedIO = Server<ClientToServerEvents, ServerToClientEvents>;
export type TypedSocket = Socket<ClientToServerEvents, ServerToClientEvents>;

export interface GameEngineDeps {
  io: TypedIO;
  rooms?: RoomManager;
  dictionary: WordDictionary;
  definitions: DefinitionService;
  disconnectGraceMs?: number;
}

export class GameEngine {
  readonly io: TypedIO;
  readonly rooms: RoomManager;
  private readonly dictionary: WordDictionary;
  private readonly definitions: DefinitionService;
  private readonly disconnectGraceMs: number;

  constructor(deps: GameEngineDeps) {
    this.io = deps.io;
    this.rooms = deps.rooms ?? new RoomManager();
    this.dictionary = deps.dictionary;
    this.definitions = deps.definitions;
    this.disconnectGraceMs = deps.disconnectGraceMs ?? 25_000;
  }

  startSolo(socket: TypedSocket, payload: StartSoloPayload): void {
    this.leaveRoom(socket);

    const name = sanitizePlayerName(payload.name) || 'Player';
    const { room, player } = this.rooms.createRoomState({
      socketId: socket.id,
      name,
      isSolo: true,
      mode: payload.mode,
      turnSeconds: payload.turnSeconds,
      gameDuration: 0,
    });

    socket.join(room.code);
    this.startTurnTimer(room);

    socket.emit('gameStart', {
      roomCode: room.code,
      players: this.rooms.toPublicPlayers(room),
      currentPlayer: player.id,
      mode: room.mode,
      turnSeconds: room.turnSeconds,
      turnEndsAt: room.turnEndsAt,
      gameDuration: 0,
      gameEndsAt: null,
      isSolo: true,
      sessionToken: player.sessionToken,
      myPlayerId: player.id,
    });
  }

  createRoom(socket: TypedSocket, payload: CreateRoomPayload): void {
    this.leaveRoom(socket);

    const name = sanitizePlayerName(payload.name);
    if (!name) {
      socket.emit('actionError', { code: 'VALIDATION_ERROR', message: 'Enter your name' });
      return;
    }

    const { room, player } = this.rooms.createRoomState({
      socketId: socket.id,
      name,
      isSolo: false,
      mode: payload.mode,
      turnSeconds: payload.turnSeconds,
      gameDuration: payload.gameDuration,
    });

    socket.join(room.code);
    socket.emit('roomCreated', {
      code: room.code,
      mode: room.mode,
      turnSeconds: room.turnSeconds,
      gameDuration: room.gameDuration,
      sessionToken: player.sessionToken,
      playerId: player.id,
    });
  }

  joinRoom(socket: TypedSocket, payload: JoinRoomPayload): void {
    const code = payload.code.toUpperCase();
    const room = this.rooms.getRoom(code);

    if (!room) {
      socket.emit('actionError', { code: 'ROOM_NOT_FOUND', message: 'Room not found.' });
      return;
    }
    if (room.phase !== 'waiting') {
      socket.emit('actionError', {
        code: 'GAME_ALREADY_STARTED',
        message: 'Game already started.',
      });
      return;
    }
    if (room.players.length >= 2) {
      socket.emit('actionError', { code: 'ROOM_FULL', message: 'Room is full.' });
      return;
    }

    const name = sanitizePlayerName(payload.name);
    if (!name) {
      socket.emit('actionError', { code: 'VALIDATION_ERROR', message: 'Enter your name' });
      return;
    }
    if (room.players[0]?.name.toLowerCase() === name.toLowerCase()) {
      socket.emit('actionError', {
        code: 'NAME_TAKEN',
        message: 'That name is taken in this room.',
      });
      return;
    }

    this.leaveRoom(socket);

    const joiner = this.rooms.addPlayerToRoom(room, socket.id, name);
    socket.join(room.code);

    this.rooms.resetRoomForMatch(room);
    this.startGameClock(room);
    this.startTurnTimer(room);

    for (const player of room.players) {
      if (!player.socketId) continue;
      this.io.to(player.socketId).emit('gameStart', {
        roomCode: room.code,
        players: this.rooms.toPublicPlayers(room),
        currentPlayer: room.currentPlayer ?? player.id,
        mode: room.mode,
        turnSeconds: room.turnSeconds,
        turnEndsAt: room.turnEndsAt,
        gameDuration: room.gameDuration,
        gameEndsAt: room.gameEndsAt,
        isSolo: false,
        sessionToken: player.sessionToken,
        myPlayerId: player.id,
      });
    }

    // Ensure joiner is subscribed even if room.players iteration order changed
    void joiner;
  }

  reconnectSession(socket: TypedSocket, payload: ReconnectSessionPayload): void {
    const room = this.rooms.getRoom(payload.roomCode.toUpperCase());
    if (!room) {
      socket.emit('actionError', {
        code: 'SESSION_EXPIRED',
        message: 'Room expired or no longer exists.',
      });
      return;
    }

    const player = room.players.find((p) => p.sessionToken === payload.sessionToken);
    if (!player) {
      socket.emit('actionError', {
        code: 'SESSION_EXPIRED',
        message: 'Session could not be restored.',
      });
      return;
    }

    this.rooms.bindSocket(room, player, socket.id);
    socket.join(room.code);

    socket.emit('gameSync', this.rooms.toSnapshot(room, player));
    socket.to(room.code).emit('playerConnectionChanged', {
      playerName: player.name,
      connected: true,
      graceSeconds: Math.round(this.disconnectGraceMs / 1000),
    });
  }

  submitWord(socket: TypedSocket, payload: SubmitWordPayload): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;

    if (room.phase !== 'playing') return;
    if (room.currentPlayer !== player.id) {
      socket.emit('actionError', { code: 'NOT_YOUR_TURN', message: 'Not your turn.' });
      return;
    }

    const word = normalizeWord(payload.word);
    if (!isAlphabeticWord(word)) {
      socket.emit('wordError', 'Letters only!');
      return;
    }

    if (word.length < 2) {
      socket.emit('wordError', 'Word must be at least 2 letters.');
      return;
    }

    if (room.expectedStart && word[0] !== room.expectedStart) {
      this.handleMistake(room, player.id, `used "${word}" - wrong starting letter`);
      return;
    }

    if (room.usedWords.has(word)) {
      this.handleMistake(room, player.id, `repeated "${word}"`);
      return;
    }

    if (!this.dictionary.has(word)) {
      this.handleMistake(room, player.id, `"${word}" is not a valid word`);
      return;
    }

    this.clearTurnTimer(room);
    const pts = scoreWord(word);
    player.score += pts;
    room.usedWords.add(word);
    room.lastWord = word;

    const cachedDef = this.definitions.getCached(word) ?? '';
    room.lastDefinition = cachedDef;
    room.expectedStart = word[word.length - 1] ?? null;
    room.round += 1;

    const playerIndex = room.isSolo ? 0 : room.players.findIndex((p) => p.id === player.id);
    room.wordLog.push({
      word,
      pts,
      playedBy: player.name,
      playerIndex,
      definition: cachedDef,
    });

    if (room.isSolo) {
      room.currentPlayer = player.id;
    } else {
      const next = room.players.find((p) => p.id !== player.id);
      room.currentPlayer = next?.id ?? player.id;
    }

    this.startTurnTimer(room);

    this.io.to(room.code).emit('wordAccepted', {
      word,
      definition: cachedDef,
      pts,
      playedBy: player.name,
      playerIndex,
      scores: room.players.map((p) => ({ name: p.name, score: p.score })),
      currentPlayer: room.currentPlayer,
      expectedStart: room.expectedStart ?? '',
      turnEndsAt: room.turnEndsAt,
      gameEndsAt: room.gameEndsAt,
      isSolo: room.isSolo,
    });

    if (!cachedDef) {
      void this.definitions.fetchDefinition(word).then((definition) => {
        if (!definition) return;
        const activeRoom = this.rooms.getRoom(room.code);
        if (!activeRoom) return;
        const logEntry = activeRoom.wordLog.find((entry) => entry.word === word);
        if (logEntry) logEntry.definition = definition;
        if (activeRoom.lastWord === word) activeRoom.lastDefinition = definition;
        this.io.to(room.code).emit('wordDefinition', { word, definition });
      });
    }
  }

  giveUp(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;
    if (room.phase !== 'playing') return;

    if (room.isSolo) {
      this.endSoloRun(room, `${player.name} ended the run`);
      return;
    }
    this.handleMistake(room, player.id, 'gave up', true);
  }

  requestEndGame(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;
    if (room.phase !== 'playing') return;

    if (room.isSolo) {
      this.endSoloRun(room, 'Run ended');
      return;
    }

    room.endVotes.add(player.id);
    const other = room.players.find((p) => p.id !== player.id);
    if (other?.socketId) {
      this.io.to(other.socketId).emit('endGameRequest', { from: player.name });
    }
  }

  acceptEndGame(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;
    if (room.phase !== 'playing') return;

    room.endVotes.add(player.id);
    if (room.endVotes.size >= 2) {
      this.endGameByTime(room, 'Ended by mutual agreement');
    }
  }

  declineEndGame(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;
    if (room.phase !== 'playing') return;

    room.endVotes.clear();
    this.io.to(room.code).emit('endGameDeclined', { by: player.name });
  }

  requestRematch(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;
    if (room.phase !== 'over') return;

    if (room.isSolo) {
      this.rooms.resetRoomForMatch(room);
      this.startTurnTimer(room);
      socket.emit('gameStart', {
        roomCode: room.code,
        players: this.rooms.toPublicPlayers(room),
        currentPlayer: player.id,
        mode: room.mode,
        turnSeconds: room.turnSeconds,
        turnEndsAt: room.turnEndsAt,
        gameDuration: 0,
        gameEndsAt: null,
        isSolo: true,
        sessionToken: player.sessionToken,
        myPlayerId: player.id,
      });
      return;
    }

    room.rematchVotes.add(player.id);

    if (room.rematchVotes.size === 1) {
      const other = room.players.find((p) => p.id !== player.id);
      socket.emit('rematchPending');
      if (other?.socketId) {
        this.io.to(other.socketId).emit('rematchRequested', { from: player.name });
      }
      return;
    }

    if (room.rematchVotes.size >= 2) {
      this.rooms.resetRoomForMatch(room);
      this.startGameClock(room);
      this.startTurnTimer(room);

      for (const p of room.players) {
        if (!p.socketId) continue;
        this.io.to(p.socketId).emit('gameStart', {
          roomCode: room.code,
          players: this.rooms.toPublicPlayers(room),
          currentPlayer: room.currentPlayer ?? p.id,
          mode: room.mode,
          turnSeconds: room.turnSeconds,
          turnEndsAt: room.turnEndsAt,
          gameDuration: room.gameDuration,
          gameEndsAt: room.gameEndsAt,
          isSolo: false,
          sessionToken: p.sessionToken,
          myPlayerId: p.id,
        });
      }
    }
  }

  leaveRoom(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;
    socket.leave(room.code);
    this.finalizePlayerDeparture(room, player, 'left the room');
  }

  handleDisconnect(socket: TypedSocket): void {
    const found = this.rooms.getBySocket(socket.id);
    if (!found) return;
    const { room, player } = found;

    this.rooms.unbindSocket(socket.id);
    player.socketId = null;
    player.connected = false;

    if (room.phase === 'over') {
      if (room.isSolo) {
        this.rooms.deleteRoom(room.code);
      } else {
        const other = room.players.find((p) => p.id !== player.id);
        if (other?.socketId) {
          this.io.to(other.socketId).emit('rematchDeclined', { reason: 'Opponent left the room' });
        }
        this.rooms.deleteRoom(room.code);
      }
      return;
    }

    this.io.to(room.code).emit('playerConnectionChanged', {
      playerName: player.name,
      connected: false,
      graceSeconds: Math.round(this.disconnectGraceMs / 1000),
    });

    player.disconnectTimer = setTimeout(() => {
      player.disconnectTimer = null;
      const latestRoom = this.rooms.getRoom(room.code);
      if (!latestRoom) return;
      this.finalizePlayerDeparture(latestRoom, player, 'disconnected');
    }, this.disconnectGraceMs);
  }

  private finalizePlayerDeparture(room: RoomState, player: PlayerState, label: string): void {
    if (room.phase === 'waiting') {
      this.rooms.deleteRoom(room.code);
      return;
    }

    if (room.phase === 'playing') {
      this.rooms.clearTimers(room);
      room.phase = 'over';
      if (room.isSolo) {
        this.rooms.deleteRoom(room.code);
        return;
      }
      const other = room.players.find((p) => p.id !== player.id);
      if (other?.socketId) {
        this.io.to(other.socketId).emit('gameOver', {
          reason: `Opponent ${label}`,
          winner: other.name,
          draw: false,
          isSolo: false,
          scores: room.players.map((p) => ({ name: p.name, score: p.score })),
        });
      }
      this.rooms.deleteRoom(room.code);
      return;
    }

    if (room.phase === 'over') {
      const other = room.players.find((p) => p.id !== player.id);
      if (other?.socketId) {
        this.io.to(other.socketId).emit('rematchDeclined', { reason: 'Opponent left the room' });
      }
      this.rooms.deleteRoom(room.code);
    }
  }

  private endSoloRun(room: RoomState, reason: string): void {
    this.rooms.clearTimers(room);
    room.phase = 'over';
    room.turnEndsAt = null;
    this.io.to(room.code).emit('gameOver', {
      reason,
      winner: null,
      draw: false,
      isSolo: true,
      scores: room.players.map((p) => ({ name: p.name, score: p.score })),
    });
  }

  private handleMistake(
    room: RoomState,
    loserId: string,
    reason: string,
    forceEndInPenalty = false,
  ): void {
    this.clearTurnTimer(room);
    const loser = room.players.find((p) => p.id === loserId);
    if (!loser || room.phase !== 'playing') return;

    if (room.isSolo) {
      if (room.mode === 'elimination') {
        this.endSoloRun(room, `${loser.name} ${reason}`);
        return;
      }
      loser.score = Math.max(0, loser.score - PENALTY_POINTS);
      room.currentPlayer = loser.id;
      this.startTurnTimer(room);
      this.io.to(room.code).emit('penalty', {
        penalisedPlayer: loser.name,
        reason,
        scores: room.players.map((p) => ({ name: p.name, score: p.score })),
        currentPlayer: room.currentPlayer,
        lastWord: room.lastWord,
        definition: room.lastDefinition,
        expectedStart: room.expectedStart,
        turnEndsAt: room.turnEndsAt,
        gameEndsAt: null,
        isSolo: true,
      });
      return;
    }

    if (room.mode === 'elimination' || forceEndInPenalty) {
      this.rooms.clearTimers(room);
      room.phase = 'over';
      room.turnEndsAt = null;
      const winner = room.players.find((p) => p.id !== loserId);
      this.io.to(room.code).emit('gameOver', {
        reason: `${loser.name} ${reason}`,
        winner: winner ? winner.name : null,
        draw: false,
        isSolo: false,
        scores: room.players.map((p) => ({ name: p.name, score: p.score })),
      });
      return;
    }

    loser.score = Math.max(0, loser.score - PENALTY_POINTS);
    const next = room.players.find((p) => p.id !== loserId);
    room.currentPlayer = next?.id ?? loser.id;
    this.startTurnTimer(room);

    this.io.to(room.code).emit('penalty', {
      penalisedPlayer: loser.name,
      reason,
      scores: room.players.map((p) => ({ name: p.name, score: p.score })),
      currentPlayer: room.currentPlayer,
      lastWord: room.lastWord,
      definition: room.lastDefinition,
      expectedStart: room.expectedStart,
      turnEndsAt: room.turnEndsAt,
      gameEndsAt: room.gameEndsAt,
      isSolo: false,
    });
  }

  private endGameByTime(room: RoomState, reason = "Time's up!"): void {
    if (room.phase !== 'playing') return;
    this.rooms.clearTimers(room);
    room.phase = 'over';
    room.turnEndsAt = null;

    const scores = room.players.map((p) => ({ name: p.name, score: p.score }));
    const sorted = [...room.players].sort((a, b) => b.score - a.score);
    const isTie = sorted.length > 1 && sorted[0]?.score === sorted[1]?.score;
    const winner = isTie ? null : (sorted[0] ?? null);

    this.io.to(room.code).emit('gameOver', {
      reason,
      winner: winner ? winner.name : null,
      draw: isTie,
      isSolo: false,
      scores,
    });
  }

  private clearTurnTimer(room: RoomState): void {
    if (room.timerRef) {
      clearTimeout(room.timerRef);
      room.timerRef = null;
    }
    room.turnEndsAt = null;
  }

  private startTurnTimer(room: RoomState): void {
    this.clearTurnTimer(room);
    if (room.turnSeconds <= 0) return;

    room.turnEndsAt = Date.now() + room.turnSeconds * 1000;
    room.timerRef = setTimeout(() => {
      if (room.currentPlayer) {
        this.handleMistake(room, room.currentPlayer, 'ran out of time');
      }
    }, room.turnSeconds * 1000);
  }

  private startGameClock(room: RoomState): void {
    if (room.gameClockRef) {
      clearTimeout(room.gameClockRef);
      room.gameClockRef = null;
    }
    if (room.gameDuration <= 0) {
      room.gameEndsAt = null;
      return;
    }
    room.gameEndsAt = Date.now() + room.gameDuration * 1000;
    room.gameClockRef = setTimeout(() => {
      this.endGameByTime(room);
    }, room.gameDuration * 1000);
  }
}
