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
    for (const evidence of [mk004, mk005]) {
      expect(evidence.environment).toBeInstanceOf(Array);
      expect(evidence.environment).toHaveLength(2);
      expect(JSON.stringify(evidence)).not.toMatch(
        /"(?:reconnectClaim|authorization|privateKey|password|secret|token)"\s*:/iu,
      );
    }
  });
});
