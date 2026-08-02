import { mkdirSync, mkdtempSync, readFileSync, symlinkSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawnSync } from 'node:child_process';

import { describe, expect, it } from 'vitest';

const roster = JSON.parse(
  readFileSync('apps/web/public/assets/roster/mk006c-roster.json', 'utf8'),
) as Record<string, unknown>;
const provenance = JSON.parse(readFileSync('assets/roster/mk006c-provenance.json', 'utf8')) as {
  fighters: { fighterId: string; protectedReferenceUsed: boolean }[];
};
const localManifest = JSON.parse(
  readFileSync('assets/roster/mk006c-local-assets.json', 'utf8'),
) as {
  rootVariable: string;
  backupRootVariable: string;
  entries: { logicalPath: string; seedPath: string; bytes: number; sha256: string }[];
};

describe('MK-006C roster asset and local-storage policy', () => {
  it('tracks one accepted heavy source, four provenance entries, and no private roots', () => {
    expect(roster).toMatchObject({
      rosterVersion: 'mk006c-roster-v1',
      budgets: { fighterCount: 4, sharedHeavyLoads: 1, newHeavyGitBytes: 0 },
    });
    expect(provenance.fighters.map((fighter) => fighter.fighterId)).toEqual([
      'aster-rime',
      'kestrel-vale',
      'orun-coil',
      'sena-gale',
    ]);
    expect(provenance.fighters.every((fighter) => !fighter.protectedReferenceUsed)).toBe(true);
    expect(localManifest.rootVariable).toBe('MK_LOCAL_ASSET_ROOT');
    expect(localManifest.backupRootVariable).toBe('MK_LOCAL_ASSET_BACKUP_ROOT');
    expect(JSON.stringify(localManifest)).not.toMatch(/\/Users\/|[A-Z]:\\/u);
    expect(localManifest.entries).toHaveLength(2);
    expect(localManifest.entries.every((entry) => !entry.logicalPath.startsWith('/'))).toBe(true);
    expect(localManifest.entries.every((entry) => /^[a-f0-9]{64}$/u.test(entry.sha256))).toBe(true);
  });

  it('syncs and verifies distinct checksummed primary and backup roots without exposing them', () => {
    const sandbox = mkdtempSync(join(tmpdir(), 'mk006c-assets-'));
    const env = {
      ...process.env,
      MK_LOCAL_ASSET_ROOT: join(sandbox, 'primary'),
      MK_LOCAL_ASSET_BACKUP_ROOT: join(sandbox, 'backup'),
    };
    const sync = spawnSync(
      process.execPath,
      ['tools/assets/verify-local-roster-assets.mjs', '--sync'],
      { cwd: process.cwd(), env, encoding: 'utf8' },
    );
    expect(sync.status, sync.stderr).toBe(0);
    const syncResult = JSON.parse(sync.stdout) as Record<string, unknown>;
    expect(syncResult).toMatchObject({ valid: true, mode: 'sync', entryCount: 2 });
    expect(sync.stdout).not.toContain(sandbox);

    const verify = spawnSync(process.execPath, ['tools/assets/verify-local-roster-assets.mjs'], {
      cwd: process.cwd(),
      env,
      encoding: 'utf8',
    });
    expect(verify.status, verify.stderr).toBe(0);
    expect(JSON.parse(verify.stdout)).toMatchObject({
      valid: true,
      mode: 'verify',
      unexpectedHeavy: [],
    });
    expect(verify.stdout).not.toContain(sandbox);
  });

  it('rejects identical primary and backup roots', () => {
    const root = mkdtempSync(join(tmpdir(), 'mk006c-identical-'));
    const result = spawnSync(process.execPath, ['tools/assets/verify-local-roster-assets.mjs'], {
      cwd: process.cwd(),
      env: {
        ...process.env,
        MK_LOCAL_ASSET_ROOT: root,
        MK_LOCAL_ASSET_BACKUP_ROOT: root,
      },
      encoding: 'utf8',
    });
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/distinct/i);
    expect(result.stderr).not.toContain(root);
  });

  it('rejects a declared path that traverses an intermediate symlink', () => {
    const sandbox = mkdtempSync(join(tmpdir(), 'mk006c-symlink-'));
    const primary = join(sandbox, 'primary');
    const backup = join(sandbox, 'backup');
    const outside = join(sandbox, 'outside');
    mkdirSync(primary);
    mkdirSync(backup);
    mkdirSync(outside);
    symlinkSync(outside, join(primary, 'source'));

    const result = spawnSync(
      process.execPath,
      ['tools/assets/verify-local-roster-assets.mjs', '--sync'],
      {
        cwd: process.cwd(),
        env: {
          ...process.env,
          MK_LOCAL_ASSET_ROOT: primary,
          MK_LOCAL_ASSET_BACKUP_ROOT: backup,
        },
        encoding: 'utf8',
      },
    );
    expect(result.status).not.toBe(0);
    expect(result.stderr).toMatch(/unsafe declared target parent/i);
    expect(result.stderr).not.toContain(sandbox);
  });
});
