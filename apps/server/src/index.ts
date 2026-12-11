import cors from '@fastify/cors';
import type { ClientToServerEvents, ServerToClientEvents } from '@wordduel/shared';
import Fastify from 'fastify';
import { Server } from 'socket.io';
import { type ServerConfig, loadConfig } from './config.js';
import { DefinitionService } from './dictionary/definitions.js';
import { WordDictionary } from './dictionary/wordList.js';
import { GameEngine } from './game/GameEngine.js';
import { registerSocketHandlers } from './socket/handlers.js';

export interface AppInstance {
  fastify: ReturnType<typeof Fastify>;
  io: Server<ClientToServerEvents, ServerToClientEvents>;
  engine: GameEngine;
  dictionary: WordDictionary;
  close: () => Promise<void>;
}

export async function createServer(
  overrides: Partial<ServerConfig> & { dictionaryWords?: Iterable<string> } = {},
): Promise<AppInstance> {
  const config = { ...loadConfig(), ...overrides };
  const fastify = Fastify({ logger: process.env.NODE_ENV !== 'test' });

  await fastify.register(cors, {
    origin: config.corsOrigins.includes('*') ? true : config.corsOrigins,
    methods: ['GET', 'POST'],
  });

  const dictionary = new WordDictionary(overrides.dictionaryWords);
  const definitions = new DefinitionService();

  const io = new Server<ClientToServerEvents, ServerToClientEvents>(fastify.server, {
    cors: {
      origin: config.corsOrigins.includes('*') ? '*' : config.corsOrigins,
      methods: ['GET', 'POST'],
    },
  });

  const engine = new GameEngine({
    io,
    dictionary,
    definitions,
    disconnectGraceMs: config.disconnectGraceMs,
  });

  registerSocketHandlers(engine);

  fastify.get('/healthz', async () => ({
    ok: true,
    rooms: engine.rooms.roomCount,
    dictionarySize: dictionary.size,
    uptimeSeconds: Math.round(process.uptime()),
  }));

  fastify.get('/api/info', async () => ({
    name: 'WordDuel API',
    version: '2.0.0-beta.1',
    dictionarySize: dictionary.size,
  }));

  const close = async () => {
    engine.rooms.disposeAll();
    await new Promise<void>((resolve) => io.close(() => resolve()));
    await fastify.close();
  };

  return { fastify, io, engine, dictionary, close };
}

async function start() {
  const config = loadConfig();
  const app = await createServer(config);

  const shutdown = async (signal: string) => {
    app.fastify.log.info(`Received ${signal}, shutting down gracefully...`);
    await app.close();
    process.exit(0);
  };

  process.once('SIGTERM', () => void shutdown('SIGTERM'));
  process.once('SIGINT', () => void shutdown('SIGINT'));

  await app.fastify.listen({ port: config.port, host: config.host });
}

// Start only when executed directly (allows createServer() import in tests)
const isEntry = process.argv[1]?.endsWith('index.ts') || process.argv[1]?.endsWith('index.js');
if (isEntry) {
  void start();
}
