import { execFileSync } from 'node:child_process';
import { existsSync, readFileSync } from 'node:fs';
import { dirname, resolve } from 'node:path';

import { describe, expect, it } from 'vitest';

function repositoryFiles(pattern: string): string[] {
  return execFileSync('git', ['ls-files', '--cached', '--others', '--exclude-standard', pattern], {
    encoding: 'utf8',
  })
    .trim()
    .split('\n')
    .filter(Boolean);
}

describe('documentation artifacts', () => {
  it('contains valid JSON files', () => {
    for (const file of repositoryFiles('*.json')) {
      expect(() => JSON.parse(readFileSync(file, 'utf8')), file).not.toThrow();
    }
  });

  it('resolves repository-local Markdown links', () => {
    const missing: string[] = [];
    for (const file of repositoryFiles('*.md')) {
      const markdown = readFileSync(file, 'utf8');
      for (const match of markdown.matchAll(/\[[^\]]*\]\(([^)]+)\)/gu)) {
        const rawTarget = match[1]?.trim().replace(/^<|>$/gu, '');
        if (
          rawTarget === undefined ||
          rawTarget.startsWith('#') ||
          /^(?:https?:|mailto:)/u.test(rawTarget)
        ) {
          continue;
        }
        const target = decodeURIComponent(rawTarget.split('#')[0] ?? '');
        if (target.length > 0 && !existsSync(resolve(dirname(file), target))) {
          missing.push(`${file} -> ${rawTarget}`);
        }
      }
    }
    expect(missing).toEqual([]);
  });

  it('keeps the physical evidence records structurally safe and complete', () => {
    const mk004 = JSON.parse(
      readFileSync('tests/evidence/mk004-2026-07-31.json', 'utf8'),
    ) as Record<string, unknown>;
    expect(mk004).toMatchObject({
      feature: 'MK-004',
      protocolVersion: 1,
      configIdentity: 'mk004-v1',
      result: 'pass',
    });
    const mk005 = JSON.parse(
      readFileSync('tests/evidence/mk005-2026-07-31.json', 'utf8'),
    ) as Record<string, unknown>;
    expect(mk005).toMatchObject({
      feature: 'MK-005',
      protocolVersion: 2,
      configIdentity: 'mk005-v1',
      controls: { reconciliationEnabled: true, result: 'pass' },
      combat: { uniqueEvents: 35, eventOrderViolations: 0, result: 'pass' },
      reconnect: { resumed: true, duplicateEffectObserved: false },
      impairment: { configuredLossRate: 0.02, result: 'pass' },
      result: 'pass',
    });
    const mk006a = JSON.parse(
      readFileSync('tests/evidence/mk006a-2026-08-01.json', 'utf8'),
    ) as Record<string, unknown>;
    expect(mk006a).toMatchObject({
      feature: 'MK-006A',
      protocolVersion: 2,
      configIdentity: 'mk005-v1',
      fighterAsset: {
        assetId: 'prototype-vanguard',
        assetVersion: '1.0.0',
        pipelineVersion: 'mk006a-blender-1',
        clients: [
          { status: 'ready', loadCount: 1, fetchCount: 1, instanceCount: 2 },
          { status: 'ready', loadCount: 1, fetchCount: 1, instanceCount: 2 },
        ],
        fallbackSmoke: 'pass',
        result: 'pass',
      },
      combat: { uniqueEvents: 35, eventOrderViolations: 0, result: 'pass' },
      reconnect: { resumed: true, duplicateEffectObserved: false },
      result: 'pass',
    });
    const fighterAsset = mk006a.fighterAsset as {
      clients: Array<{ maxBelow30Ms: number }>;
      screenshots: string[];
      stateCoverage: string[];
    };
    expect(fighterAsset.stateCoverage).toEqual([
      'idle',
      'forward',
      'backward',
      'strafeLeft',
      'strafeRight',
      'turn',
      'light',
      'heavy',
      'block',
      'blockedHit',
      'hit',
      'knockout',
      'reset',
    ]);
    expect(fighterAsset.clients.every(({ maxBelow30Ms }) => maxBelow30Ms <= 5_000)).toBe(true);
    expect(fighterAsset.screenshots.every((path) => existsSync(path))).toBe(true);

    const mk006b = JSON.parse(
      readFileSync('tests/evidence/mk006b-2026-08-01.json', 'utf8'),
    ) as Record<string, unknown>;
    expect(mk006b).toMatchObject({
      feature: 'MK-006B',
      protocolVersion: 2,
      configIdentity: 'mk005-v1',
      windowsRoute: {
        physicalAttempted: true,
        physicalResult: 'available',
        used: 'physical',
      },
      fighterAsset: {
        assetId: 'kestrel-vale',
        assetVersion: '1.0.0',
        pipelineVersion: 'mk006b-blender-1',
        clients: [
          {
            status: 'ready',
            loadCount: 1,
            fetchCount: 1,
            instanceCount: 2,
            role: 'mac-local',
            graphicsApi: 'webgpu',
          },
          {
            status: 'ready',
            loadCount: 1,
            fetchCount: 1,
            instanceCount: 2,
            role: 'windows-remote',
            graphicsApi: 'webgl2',
          },
        ],
        palettes: { sharedGlb: true, valueSeparated: true, result: 'pass' },
        presentation: {
          duplicateCues: 0,
          maxHitStopMs: 70,
          maxCameraShakeMeters: 0.08,
          cameraShakeOffMaxMeters: 0,
          result: 'pass',
        },
        authority: {
          eventMismatch: 0,
          resourceMismatch: 0,
          resultMismatch: 0,
          result: 'pass',
        },
        fallbackSmoke: 'pass',
        result: 'pass',
      },
      combat: { uniqueEvents: 42, eventOrderViolations: 0, result: 'pass' },
      reconnect: { resumed: true, duplicateEffectObserved: false },
      result: 'pass',
    });
    const rosterAsset = mk006b.fighterAsset as {
      clients: Array<{ maxBelow30Ms: number }>;
      screenshots: string[];
      stateCoverage: string[];
    };
    expect(rosterAsset.stateCoverage).toEqual([
      'idle',
      'forward',
      'backward',
      'strafeLeft',
      'strafeRight',
      'turn',
      'light',
      'heavy',
      'block',
      'blockedHit',
      'guardBreak',
      'hitLeft',
      'hitRight',
      'knockout',
      'reset',
      'victory',
      'defeat',
    ]);
    expect(rosterAsset.clients.every(({ maxBelow30Ms }) => maxBelow30Ms <= 5_000)).toBe(true);
    expect(rosterAsset.screenshots.every((path) => existsSync(path))).toBe(true);

    const mk006c = JSON.parse(
      readFileSync('tests/evidence/mk006c-2026-08-01.json', 'utf8'),
    ) as Record<string, unknown>;
    expect(mk006c).toMatchObject({
      feature: 'MK-006C',
      protocolVersion: 3,
      configIdentity: 'mk006c-v2',
      pointerLock: {
        exactCanvas: true,
        cursorHidden: true,
        relativeDeltasOnly: true,
        continuousSecondsPerDirection: 10,
        unexpectedExits: 0,
        result: 'pass',
      },
      rosterMvp: {
        rosterVersion: 'mk006c-roster-v1',
        fighters: ['aster-rime', 'kestrel-vale', 'orun-coil', 'sena-gale'],
        palettesPerFighter: 2,
        selectedPair: ['aster-rime', 'orun-coil'],
        mirror: {
          fighterId: 'kestrel-vale',
          paletteIds: ['primary', 'primary'],
          distinctMarkerFallback: true,
          result: 'pass',
        },
        storage: {
          primaryValid: true,
          backupValid: true,
          trackedNewHeavyBytes: 0,
          result: 'pass',
        },
        result: 'pass',
      },
      windowsRoute: {
        physicalAttempted: true,
        physicalResult: 'available',
        used: 'physical',
      },
      combat: { uniqueEvents: 42, eventOrderViolations: 0, result: 'pass' },
      reconnect: { resumed: true, duplicateEffectObserved: false },
      result: 'pass',
    });
    const mk006cRoster = mk006c.rosterMvp as { externalScreenshots: string[] };
    expect(mk006cRoster.externalScreenshots).toHaveLength(10);
    expect(
      mk006cRoster.externalScreenshots.every((path) =>
        path.startsWith('external-evidence/mk006c/'),
      ),
    ).toBe(true);

    const mk006d = JSON.parse(
      readFileSync('tests/evidence/mk006d-2026-08-02.json', 'utf8'),
    ) as Record<string, unknown>;
    expect(mk006d).toMatchObject({
      feature: 'MK-006D',
      protocolVersion: 3,
      configIdentity: 'mk006c-v2',
      localMvp: {
        arena: {
          arenaId: 'broken-meridian',
          runtimeBytes: 0,
          boundaryMismatches: 0,
          decorativeCollisions: 0,
          fallbackSmoke: 'pass',
        },
        presentation: { duplicateEmissions: 0, result: 'pass' },
        audio: { cueCount: 15, encodedGitBytes: 0, result: 'pass' },
        physicalRoutes: {
          macBook: { directPhysical: true, result: 'pass' },
          windows: { directPhysical: true, result: 'pass' },
        },
        ownerVerdict: { verdict: 'accepted' },
        result: 'pass',
      },
      result: 'pass',
    });

    for (const evidence of [mk004, mk005, mk006a, mk006b, mk006c, mk006d]) {
      expect(evidence.environment).toBeInstanceOf(Array);
      expect(evidence.environment).toHaveLength(2);
      expect(JSON.stringify(evidence)).not.toMatch(
        /"(?:reconnectClaim|authorization|privateKey|password|secret|token)"\s*:/iu,
      );
    }
  });
});
