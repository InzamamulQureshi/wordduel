import {
  CreateRoomSchema,
  JoinRoomSchema,
  ReconnectSessionSchema,
  StartSoloSchema,
  SubmitWordSchema,
} from '@wordduel/shared';
import type { ZodType, ZodTypeDef } from 'zod';
import type { GameEngine, TypedSocket } from '../game/GameEngine.js';

function parsePayload<T>(
  socket: TypedSocket,
  schema: ZodType<T, ZodTypeDef, unknown>,
  raw: unknown,
): T | undefined {
  const result = schema.safeParse(raw);
  if (!result.success) {
    const firstIssue = result.error.issues[0]?.message ?? 'Invalid request payload.';
    socket.emit('actionError', {
      code: 'VALIDATION_ERROR',
      message: firstIssue,
    });
    return undefined;
  }
  return result.data;
}

export function registerSocketHandlers(engine: GameEngine): void {
  engine.io.on('connection', (socket) => {
    socket.on('startSolo', (raw) => {
      const payload = parsePayload(socket, StartSoloSchema, raw);
      if (payload) engine.startSolo(socket, payload);
    });

    socket.on('createRoom', (raw) => {
      const payload = parsePayload(socket, CreateRoomSchema, raw);
      if (payload) engine.createRoom(socket, payload);
    });

    socket.on('joinRoom', (raw) => {
      const payload = parsePayload(socket, JoinRoomSchema, raw);
      if (payload) engine.joinRoom(socket, payload);
    });

    socket.on('reconnectSession', (raw) => {
      const payload = parsePayload(socket, ReconnectSessionSchema, raw);
      if (payload) engine.reconnectSession(socket, payload);
    });

    socket.on('submitWord', (raw) => {
      const payload = parsePayload(socket, SubmitWordSchema, raw);
      if (payload) engine.submitWord(socket, payload);
    });

    socket.on('giveUp', () => engine.giveUp(socket));
    socket.on('requestEndGame', () => engine.requestEndGame(socket));
    socket.on('acceptEndGame', () => engine.acceptEndGame(socket));
    socket.on('declineEndGame', () => engine.declineEndGame(socket));
    socket.on('requestRematch', () => engine.requestRematch(socket));
    socket.on('leaveRoom', () => engine.leaveRoom(socket));
    socket.on('disconnect', () => engine.handleDisconnect(socket));
  });
}
