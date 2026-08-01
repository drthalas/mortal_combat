import { createGameServer } from './server.js';

function integerEnvironment(name: string, fallback: number): number {
  const raw = process.env[name];
  if (raw === undefined) return fallback;
  const value = Number.parseInt(raw, 10);
  if (!Number.isInteger(value) || value < 0 || value > 65_535) {
    throw new Error(`${name} must be a valid port`);
  }
  return value;
}

const allowedOrigins = (
  process.env.ALLOWED_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173'
)
  .split(',')
  .map((origin) => origin.trim())
  .filter(Boolean);

const server = createGameServer({
  port: integerEnvironment('PORT', 3001),
  host: process.env.HOST ?? '0.0.0.0',
  allowedOrigins,
  build: process.env.BUILD_SHA ?? 'development',
});

await server.start();

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.on(signal, () => {
    void server.stop().finally(() => process.exit(0));
  });
}
