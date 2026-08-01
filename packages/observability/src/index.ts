export * from './evidence.js';

const redactedKeys = new Set([
  'authorization',
  'cookie',
  'password',
  'reconnectclaim',
  'secret',
  'token',
]);

export function redact(value: unknown): unknown {
  if (Array.isArray(value)) {
    return value.map(redact);
  }
  if (value !== null && typeof value === 'object') {
    return Object.fromEntries(
      Object.entries(value).map(([key, entry]) => [
        key,
        redactedKeys.has(key.toLowerCase()) ? '[REDACTED]' : redact(entry),
      ]),
    );
  }
  return value;
}

export interface StructuredLogger {
  info(event: string, fields?: Record<string, unknown>): void;
  warn(event: string, fields?: Record<string, unknown>): void;
  error(event: string, fields?: Record<string, unknown>): void;
}

export function createJsonLogger(write: (line: string) => void = console.log): StructuredLogger {
  const emit = (level: string, event: string, fields: Record<string, unknown> = {}): void => {
    const safeFields = redact(fields) as Record<string, unknown>;
    write(
      JSON.stringify({
        timestamp: new Date().toISOString(),
        level,
        event,
        ...safeFields,
      }),
    );
  };
  return {
    info: (event, fields) => emit('info', event, fields),
    warn: (event, fields) => emit('warn', event, fields),
    error: (event, fields) => emit('error', event, fields),
  };
}
