import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const forbidden = ['@babylonjs', 'react', 'node:http', 'fastify', "from 'ws'", 'railway'];

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? sourceFiles(path) : path.endsWith('.ts') ? [path] : [];
  });
}

describe('shared core boundary', () => {
  it('contains implementation and no browser/server/hosting imports', () => {
    const root = join(import.meta.dirname, '../../packages/game-core/src');
    const files = sourceFiles(root);
    expect(files.length).toBeGreaterThan(0);
    for (const file of files) {
      const source = readFileSync(file, 'utf8').toLowerCase();
      for (const dependency of forbidden) {
        expect(source, `${file} imports forbidden dependency ${dependency}`).not.toContain(
          dependency,
        );
      }
    }
  });
});
