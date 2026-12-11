import type { ClientToServerEvents, ServerToClientEvents } from '@wordduel/shared';
import { type Socket, io as createClient } from 'socket.io-client';
import { afterEach, describe, expect, it } from 'vitest';
import { type AppInstance, createServer } from '../src/index.js';

type ClientSocket = Socket<ServerToClientEvents, ClientToServerEvents>;

function onceEvent<K extends keyof ServerToClientEvents>(
  socket: ClientSocket,
  event: K,
): Promise<Parameters<ServerToClientEvents[K]>[0]> {
  return new Promise((resolve) => {
    socket.once(event, ((payload: Parameters<ServerToClientEvents[K]>[0]) => {
      resolve(payload);
    }) as ServerToClientEvents[K]);
  });
}

describe('WordDuel server integration', () => {
  const cleanups: Array<() => Promise<void>> = [];

  afterEach(async () => {
    while (cleanups.length > 0) {
      const fn = cleanups.pop();
      if (fn) await fn();
    }
  });

  async function bootServer(graceMs = 500) {
    const app: AppInstance = await createServer({
      corsOrigins: ['*'],
      disconnectGraceMs: graceMs,
      dictionaryWords: ['tiger', 'rabbit', 'thorn', 'night', 'apple', 'elephant'],
    });
    await app.fastify.listen({ port: 0, host: '127.0.0.1' });
    const address = app.fastify.server.address();
    if (!address || typeof address === 'string') {
      throw new Error('Expected TCP address');
    }
    const url = `http://127.0.0.1:${address.port}`;
    cleanups.push(() => app.close());
    return { app, url };
  }

  function connectClient(url: string): ClientSocket {
    const client: ClientSocket = createClient(url, {
      transports: ['websocket'],
      forceNew: true,
    });
    cleanups.push(async () => {
      client.disconnect();
    });
    return client;
  }

  it('serves /healthz with dictionary metadata', async () => {
    const { url } = await bootServer();
    const res = await fetch(`${url}/healthz`);
    expect(res.status).toBe(200);
    const body = (await res.json()) as { ok: boolean; dictionarySize: number };
    expect(body.ok).toBe(true);
    expect(body.dictionarySize).toBe(6);
  });

  it('runs a full multiplayer match, penalty, mutual end, and rematch', async () => {
    const { url } = await bootServer();
    const p1 = connectClient(url);
    const p2 = connectClient(url);

    await Promise.all([
      new Promise<void>((r) => p1.once('connect', () => r())),
      new Promise<void>((r) => p2.once('connect', () => r())),
    ]);

    const createdPromise = onceEvent(p1, 'roomCreated');
    p1.emit('createRoom', { name: 'Alice', turnSeconds: 15, gameDuration: 300, mode: 'penalty' });
    const created = await createdPromise;
    expect(created.code).toHaveLength(5);

    const p1Start = onceEvent(p1, 'gameStart');
    const p2Start = onceEvent(p2, 'gameStart');
    p2.emit('joinRoom', { name: 'Bob', code: created.code });
    const [start1, start2] = await Promise.all([p1Start, p2Start]);
    expect(start1.players).toHaveLength(2);
    expect(start2.currentPlayer).toBe(start1.myPlayerId);

    const word1Promise = onceEvent(p2, 'wordAccepted');
    p1.emit('submitWord', { word: 'tiger' });
    const word1 = await word1Promise;
    expect(word1.word).toBe('tiger');
    expect(word1.pts).toBe(3);
    expect(word1.expectedStart).toBe('r');

    // Bob submits invalid word in penalty mode
    const penaltyPromise = onceEvent(p1, 'penalty');
    p2.emit('submitWord', { word: 'ratzzz' });
    const penalty = await penaltyPromise;
    expect(penalty.penalisedPlayer).toBe('Bob');
    expect(penalty.currentPlayer).toBe(start1.myPlayerId);

    // Mutual end game
    const reqPromise = onceEvent(p2, 'endGameRequest');
    p1.emit('requestEndGame');
    const req = await reqPromise;
    expect(req.from).toBe('Alice');

    const over1 = onceEvent(p1, 'gameOver');
    const over2 = onceEvent(p2, 'gameOver');
    p2.emit('acceptEndGame');
    const [end1, end2] = await Promise.all([over1, over2]);
    expect(end1.winner).toBe('Alice');
    expect(end2.winner).toBe('Alice');

    // Rematch
    const pendingPromise = onceEvent(p1, 'rematchPending');
    const requestedPromise = onceEvent(p2, 'rematchRequested');
    p1.emit('requestRematch');
    await Promise.all([pendingPromise, requestedPromise]);

    const rematch1 = onceEvent(p1, 'gameStart');
    const rematch2 = onceEvent(p2, 'gameStart');
    p2.emit('requestRematch');
    const [r1, r2] = await Promise.all([rematch1, rematch2]);
    expect(r1.players.every((p) => p.score === 0)).toBe(true);
    expect(r2.roomCode).toBe(created.code);
  });

  it('restores player session on reconnect within grace window', async () => {
    const { url } = await bootServer(2000);
    const p1 = connectClient(url);
    const p2 = connectClient(url);

    await Promise.all([
      new Promise<void>((r) => p1.once('connect', () => r())),
      new Promise<void>((r) => p2.once('connect', () => r())),
    ]);

    const createdP = onceEvent(p1, 'roomCreated');
    p1.emit('createRoom', { name: 'Alice', turnSeconds: 0, gameDuration: 0, mode: 'elimination' });
    const created = await createdP;

    const p2StartP = onceEvent(p2, 'gameStart');
    p2.emit('joinRoom', { name: 'Bob', code: created.code });
    const p2Start = await p2StartP;

    // P2 disconnects briefly and reconnects with sessionToken
    const connDropP = onceEvent(p1, 'playerConnectionChanged');
    p2.disconnect();
    const dropEvt = await connDropP;
    expect(dropEvt.connected).toBe(false);

    const p2Reconnected = connectClient(url);
    await new Promise<void>((r) => p2Reconnected.once('connect', () => r()));

    const syncP = onceEvent(p2Reconnected, 'gameSync');
    const connRestoreP = onceEvent(p1, 'playerConnectionChanged');
    p2Reconnected.emit('reconnectSession', {
      roomCode: created.code,
      sessionToken: p2Start.sessionToken ?? '',
    });
    const [sync, restoreEvt] = await Promise.all([syncP, connRestoreP]);
    expect(sync.roomCode).toBe(created.code);
    expect(sync.myPlayerId).toBe(p2Start.myPlayerId);
    expect(restoreEvt.connected).toBe(true);
  });
});
