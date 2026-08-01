import { readFileSync, readdirSync, statSync } from 'node:fs';
import { join } from 'node:path';

import { describe, expect, it } from 'vitest';

const forbidden = ['@babylonjs', 'react', 'node:http', 'fastify', "from 'ws'", 'railway'];
const allowedRuntimeDependencies = new Set([
  '@babylonjs/core',
  '@babylonjs/loaders',
  '@fastify/cors',
  '@vitejs/plugin-react',
  'fastify',
  'react',
  'react-dom',
  'vite',
  'ws',
  'zod',
]);

function sourceFiles(directory: string): string[] {
  return readdirSync(directory).flatMap((entry) => {
    const path = join(directory, entry);
    return statSync(path).isDirectory() ? sourceFiles(path) : path.endsWith('.ts') ? [path] : [];
  });
}

function allFiles(directory: string): string[] {
  return readdirSync(directory)
    .filter((entry) => entry !== 'node_modules' && entry !== 'dist')
    .flatMap((entry) => {
      const path = join(directory, entry);
      return statSync(path).isDirectory() ? allFiles(path) : [path];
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

describe('MK-005 scope boundary', () => {
  it('adds no unreviewed runtime dependency or final binary game asset', () => {
    const repositoryRoot = join(import.meta.dirname, '../..');
    const manifests = [
      'apps/web/package.json',
      'apps/game-server/package.json',
      'packages/game-core/package.json',
      'packages/game-config/package.json',
      'packages/protocol/package.json',
      'packages/observability/package.json',
    ];
    for (const manifest of manifests) {
      const parsed = JSON.parse(readFileSync(join(repositoryRoot, manifest), 'utf8')) as {
        dependencies?: Record<string, string>;
      };
      for (const dependency of Object.keys(parsed.dependencies ?? {})) {
        if (dependency.startsWith('@mk/')) continue;
        expect(allowedRuntimeDependencies.has(dependency), `${manifest}: ${dependency}`).toBe(true);
      }
    }

    const binaryAsset = /\.(?:glb|gltf|fbx|obj|png|jpe?g|webp|gif|mp3|wav|ogg|mp4)$/iu;
    const webFiles = allFiles(join(repositoryRoot, 'apps/web'));
    expect(webFiles.some((file) => binaryAsset.test(file))).toBe(false);
  });
});
