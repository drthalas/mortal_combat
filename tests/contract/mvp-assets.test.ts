import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';

const readJson = (path: string) =>
  JSON.parse(readFileSync(path, 'utf8')) as Record<string, unknown>;

describe('MK-006D original arena/audio/local asset contracts', () => {
  it('passes the deterministic manifest, checksum, provenance, path, and binary validator', () => {
    expect(() =>
      execFileSync(process.execPath, ['tools/assets/validate-mvp-assets.mjs'], {
        cwd: process.cwd(),
        stdio: 'pipe',
      }),
    ).not.toThrow();
  });

  it('records project-owned redistributable provenance without external or protected inputs', () => {
    for (const path of [
      'assets/arena/broken-meridian/provenance.json',
      'assets/audio/mk006d-provenance.json',
    ]) {
      const provenance = readJson(path);
      expect(provenance.redistributionAllowed).toBe(true);
      expect(provenance.officialExtractedAssets).toBe(false);
      expect(provenance.paidOrCredentialedServices).toBe(false);
      expect(provenance.externalContentAssets).toBe(false);
      expect(JSON.stringify(provenance)).not.toMatch(
        /(ghp_|github_pat_|AKIA|BEGIN (?:RSA |OPENSSH )?PRIVATE KEY|\/Users\/)/u,
      );
    }
  });

  it('inherits frozen Kestrel storage and declares no new heavy entry or Git binary', () => {
    const local = readJson('assets/local/mk006d-local-assets.json') as {
      policy: { newRegularGitBinaryBytes: number; absoluteRootsTracked: boolean };
      inheritedManifest: string;
      newHeavyEntries: unknown[];
      generatedPackages: { generatorPath: string }[];
    };
    expect(local.policy).toMatchObject({
      newRegularGitBinaryBytes: 0,
      absoluteRootsTracked: false,
    });
    expect(local.inheritedManifest).toBe('assets/roster/mk006c-local-assets.json');
    expect(local.newHeavyEntries).toEqual([]);
    expect(
      local.generatedPackages.every(({ generatorPath }) => !generatorPath.startsWith('/')),
    ).toBe(true);
  });
});
