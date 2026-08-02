import { execFileSync } from 'node:child_process';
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

describe('MK-005/MK-006A/MK-006B/MK-006C scope boundary', () => {
  it('adds no unreviewed runtime dependency and permits only the declared fighter binaries', () => {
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

    const binaryAsset = /\.(?:glb|gltf|fbx|obj|blend|png|jpe?g|webp|gif|mp3|wav|ogg|mp4)$/iu;
    const webFiles = allFiles(join(repositoryRoot, 'apps/web'));
    const allowedWebBinaries = [
      join(repositoryRoot, 'apps/web/public/assets/fighters/kestrel-vale/kestrel-vale.glb'),
      join(
        repositoryRoot,
        'apps/web/public/assets/fighters/prototype-vanguard/prototype-vanguard.glb',
      ),
    ];
    expect(webFiles.filter((file) => binaryAsset.test(file)).sort()).toEqual(
      allowedWebBinaries.sort(),
    );

    const fighterRoots = [
      join(repositoryRoot, 'assets/fighters/kestrel-vale'),
      join(repositoryRoot, 'apps/web/public/assets/fighters/kestrel-vale'),
      join(repositoryRoot, 'assets/fighters/prototype-vanguard'),
      join(repositoryRoot, 'apps/web/public/assets/fighters/prototype-vanguard'),
    ];
    const forbiddenAssetName =
      /(?:sub[-_ ]?zero|scorpion|raiden|kitana|fatality|gore|dismember|railway)/iu;
    for (const root of fighterRoots) {
      for (const file of allFiles(root)) {
        expect(file, `protected/out-of-scope asset name: ${file}`).not.toMatch(forbiddenAssetName);
        if (!binaryAsset.test(file)) continue;
        const content = readFileSync(file);
        expect(
          content.subarray(0, 40).toString('utf8'),
          `Git LFS pointer is forbidden for the scoped regular-Git asset: ${file}`,
        ).not.toContain('version https://git-lfs.github.com');
        expect(statSync(file).size, `${file} exceeds the per-binary policy`).toBeLessThanOrEqual(
          10 * 2 ** 20,
        );
      }
    }
  });

  it('keeps MK-006C free of dependency, deployment, protected-roster, and heavy-binary drift', () => {
    const repositoryRoot = join(import.meta.dirname, '../..');
    const changed = execFileSync('git', ['status', '--porcelain=v1', '--untracked-files=all'], {
      cwd: repositoryRoot,
      encoding: 'utf8',
    })
      .trim()
      .split('\n')
      .filter(Boolean)
      .map((line) => line.slice(3));
    expect(changed).not.toContain('pnpm-lock.yaml');
    expect(
      changed.filter((path) => /(?:^|\/)(?:package-lock\.json|yarn\.lock)$/u.test(path)),
    ).toEqual([]);
    expect(
      changed.filter((path) =>
        /(?:^|\/)(?:railway(?:\.json|\.toml)?|wrangler(?:\.jsonc?|\.toml)?|Procfile)$/iu.test(path),
      ),
    ).toEqual([]);
    expect(
      changed.filter((path) =>
        /(?:sub[-_ ]?zero|scorpion|raiden|kitana|fatality|gore|dismember)/iu.test(path),
      ),
    ).toEqual([]);
    expect(changed.filter((path) => /\.(?:glb|blend|png|jpe?g|webp|mp4)$/iu.test(path))).toEqual(
      [],
    );
  });
});
