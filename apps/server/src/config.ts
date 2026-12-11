import 'dotenv/config';

export interface ServerConfig {
  port: number;
  host: string;
  corsOrigins: string[];
  disconnectGraceMs: number;
}

export function loadConfig(): ServerConfig {
  const port = Number.parseInt(process.env.PORT ?? '3001', 10);
  const rawCors = process.env.CORS_ORIGIN ?? 'http://localhost:5173,https://wordduels.vercel.app';
  const corsOrigins = rawCors
    .split(',')
    .map((origin) => origin.trim())
    .filter(Boolean);

  return {
    port: Number.isFinite(port) && port > 0 ? port : 3001,
    host: process.env.HOST ?? '0.0.0.0',
    corsOrigins,
    disconnectGraceMs: 25_000,
  };
}
