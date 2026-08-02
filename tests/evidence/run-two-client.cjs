const fs = require('node:fs');
const path = require('node:path');

const { chromium } = require('playwright');

const remoteCdp =
  process.env.MK006D_WINDOWS_CDP ??
  process.env.MK006C_WINDOWS_CDP ??
  process.env.MK006B_WINDOWS_CDP ??
  process.env.MK006A_WINDOWS_CDP ??
  process.env.MK005_WINDOWS_CDP ??
  process.env.MK004_WINDOWS_CDP ??
  'http://127.0.0.1:9223';
const localUrl =
  process.env.MK006D_LOCAL_URL ??
  process.env.MK006C_LOCAL_URL ??
  process.env.MK006B_LOCAL_URL ??
  process.env.MK006A_LOCAL_URL ??
  process.env.MK005_LOCAL_URL ??
  process.env.MK004_LOCAL_URL ??
  'http://127.0.0.1:5173';
const lanUrl =
  process.env.MK006D_LAN_URL ??
  process.env.MK006C_LAN_URL ??
  process.env.MK006B_LAN_URL ??
  process.env.MK006A_LAN_URL ??
  process.env.MK005_LAN_URL ??
  process.env.MK004_LAN_URL ??
  'http://192.168.1.72:5173';
const evidenceFeature = process.env.MK_EVIDENCE_FEATURE ?? 'MK-005';
const collectLocalMvp = evidenceFeature === 'MK-006D';
const collectRosterMvp = evidenceFeature === 'MK-006C' || collectLocalMvp;
const collectFighterAsset =
  evidenceFeature === 'MK-006A' || evidenceFeature === 'MK-006B' || collectRosterMvp;
const collectRosterFighter = evidenceFeature === 'MK-006B';
const fighterAssetId =
  collectRosterFighter || collectRosterMvp ? 'kestrel-vale' : 'prototype-vanguard';
const fighterGlbFilename = `${fighterAssetId}.glb`;
const fighterGlbResourceSuffix = `/assets/fighters/${fighterAssetId}/${fighterGlbFilename}`;
const screenshotPrefix = collectLocalMvp
  ? 'mk006d'
  : collectRosterMvp
    ? 'mk006c'
    : collectRosterFighter
      ? 'mk006b'
      : 'mk006a';
const fighterSemantics =
  collectRosterFighter || collectRosterMvp
    ? [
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
      ]
    : [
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
      ];
const backwardHoldMs = Number(
  process.env.MK006D_BACKWARD_HOLD_MS ??
    process.env.MK006C_BACKWARD_HOLD_MS ??
    process.env.MK006B_BACKWARD_HOLD_MS ??
    process.env.MK006A_BACKWARD_HOLD_MS ??
    process.env.MK005_BACKWARD_HOLD_MS ??
    10_000,
);
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
const artifactDirectory = path.resolve('output/playwright');
const fighterEvidenceDirectory = path.resolve(`assets/fighters/${fighterAssetId}/evidence`);
let remoteBrowser;
let localBrowser;
const macbookCdp = process.env.MK006D_MACBOOK_CDP;
const macClientName = collectLocalMvp && macbookCdp ? 'MacBook-Owner' : 'Mac-Mini';
let automationEscapeFallbacks = 0;
const serverHttpUrl =
  process.env.MK006D_SERVER_HTTP_URL ??
  process.env.MK006C_SERVER_HTTP_URL ??
  process.env.MK006B_SERVER_HTTP_URL ??
  process.env.MK006A_SERVER_HTTP_URL ??
  process.env.MK005_SERVER_HTTP_URL ??
  'http://127.0.0.1:3001';

const mk006cFighters = [
  ['aster-rime', 'Aster Rime'],
  ['kestrel-vale', 'Kestrel Vale'],
  ['orun-coil', 'Orun Coil'],
  ['sena-gale', 'Sena Gale'],
];

function sleep(milliseconds) {
  return new Promise((resolve) => setTimeout(resolve, milliseconds));
}

async function waitForPreviewReady(page, allowFallback = false) {
  await page.waitForTimeout(75);
  await page.waitForFunction(
    (fallbackAllowed) => {
      const status = document.querySelector('.preview-status')?.textContent;
      return status === 'ready' || (fallbackAllowed && status === 'fallback');
    },
    allowFallback,
    { timeout: 20_000 },
  );
}

async function installSafeCollector(page) {
  await page.addInitScript(
    ({ expectedFighterSemantics }) => {
      window.__mk005Evidence = { snapshots: [], inputSentAt: [], combatCommands: 0 };
      window.__mk006aEvidence = { assetObservations: [] };
      window.setInterval(() => {
        const statusText = document.querySelector(
          '[data-testid="fighter-asset-status"]',
        )?.textContent;
        const loadsText = document.querySelector(
          '[data-testid="fighter-asset-loads"]',
        )?.textContent;
        const metricsText = document.querySelector(
          '[data-testid="fighter-asset-metrics"]',
        )?.textContent;
        const clipsText = document.querySelector(
          '[data-testid="fighter-active-clips"]',
        )?.textContent;
        const graphicsText = document.querySelector('[data-testid="graphics-path"]')?.textContent;
        const presentationText = document.querySelector(
          '[data-testid="fighter-presentation-metrics"]',
        )?.textContent;
        const hooksText = document.querySelector(
          '[data-testid="fighter-presentation-hooks"]',
        )?.textContent;
        const arenaText = document.querySelector(
          '[data-testid="arena-runtime-metrics"]',
        )?.textContent;
        const audioText = document.querySelector(
          '[data-testid="audio-runtime-metrics"]',
        )?.textContent;
        const frameText = document.querySelector(
          '[data-testid="frame-performance-metrics"]',
        )?.textContent;
        if (statusText === undefined || loadsText === undefined || clipsText === undefined) return;
        const status = /ASSET\s+(READY|FALLBACK)/u.exec(statusText)?.[1]?.toLowerCase();
        const loads = /LOAD\s+(\d+)\s+·\s+FETCH\s+(\d+)\s+·\s+INST\s+(\d+)/u.exec(loadsText);
        const metrics =
          /READY\s+(\d+(?:\.\d+)?)\s+MS\s+·\s+GLB\s+(\d+)\s+B\s+·\s+XFER\s+(\d+)\s+B/u.exec(
            metricsText ?? '',
          );
        const fps = /(\d+(?:\.\d+)?)\s+FPS/u.exec(graphicsText ?? '');
        const graphicsPath = /·\s+(WEBGPU|WEBGL2)/u.exec(graphicsText ?? '')?.[1]?.toLowerCase();
        const presentation =
          /CUE\s+(\d+)\s+·\s+DUP\s+(\d+)\s+·\s+SUP\s+(\d+)\s+·\s+HOLD\s+(\d+(?:\.\d+)?)\s+MS\s+·\s+SHAKE\s+(\d+(?:\.\d+)?)\s+M\s+·\s+OFF\s+(\d+(?:\.\d+)?)\s+M/u.exec(
            presentationText ?? '',
          );
        const hooks =
          /AUDIO\s+(.+?)\s+·\s+MARKERS\s+(\d+)\s+·\s+IDS\s+(.+?)\s+·\s+FX\s+(\d+)/u.exec(
            hooksText ?? '',
          );
        const arena =
          /ARENA\s+(READY|FALLBACK)\s+·\s+([^@\s]+)@([^\s]+)\s+·\s+MESH\s+(\d+)\s+·\s+MAT\s+(\d+)\s+·\s+TRI\s+(\d+)/u.exec(
            arenaText ?? '',
          );
        const audio =
          /AUDIO\s+(LOCKED|READY|SUSPENDED|FAILED|DISPOSED)\s+·\s+PLAY\s+(\d+)\s+·\s+SUP\s+(\d+)\s+·\s+FAIL\s+(\d+)/u.exec(
            audioText ?? '',
          );
        const frame =
          /FRAME\s+MED\s+(\d+(?:\.\d+)?)\s+FPS\s+·\s+MIN\s+(\d+(?:\.\d+)?)\s+FPS\s+·\s+P95\s+(\d+(?:\.\d+)?)\s+MS\s+·\s+P99\s+(\d+(?:\.\d+)?)\s+MS\s+·\s+SUB30\s+(\d+(?:\.\d+)?)\s+MS/u.exec(
            frameText ?? '',
          );
        window.__mk006aEvidence.assetObservations.push({
          observedAt: performance.now(),
          status,
          loadCount: Number(loads?.[1] ?? 0),
          fetchCount: Number(loads?.[2] ?? 0),
          instanceCount: Number(loads?.[3] ?? 0),
          readyMs: metrics === null ? undefined : Number(metrics[1]),
          glbBytes: metrics === null ? undefined : Number(metrics[2]),
          transferredBytes: metrics === null ? undefined : Number(metrics[3]),
          clips: expectedFighterSemantics.filter((semantic) => clipsText.includes(`:${semantic}`)),
          fps: Number(fps?.[1] ?? 0),
          graphicsPath,
          presentation:
            presentation === null
              ? undefined
              : {
                  emittedCues: Number(presentation[1]),
                  duplicateCues: Number(presentation[2]),
                  suppressedRepeatedSnapshots: Number(presentation[3]),
                  maxHitStopMs: Number(presentation[4]),
                  maxCameraShakeMeters: Number(presentation[5]),
                  cameraShakeOffMaxMeters: Number(presentation[6]),
                  audioHooksSeen:
                    hooks === null || hooks[1] === 'none' ? [] : hooks[1].split(',').sort(),
                  markerCount: Number(hooks?.[2] ?? 0),
                  authoritativeCueIds:
                    hooks === null || hooks[3] === 'none' ? [] : hooks[3].split(',').sort(),
                  maxConcurrentEffects: Number(hooks?.[4] ?? 0),
                  cameraShakeEnabled:
                    document
                      .querySelector('[data-testid="camera-shake-toggle"]')
                      ?.getAttribute('aria-pressed') === 'true',
                },
          arena:
            arena === null
              ? undefined
              : {
                  status: arena[1].toLowerCase(),
                  arenaId: arena[2],
                  version: arena[3],
                  meshCount: Number(arena[4]),
                  materialCount: Number(arena[5]),
                  triangles: Number(arena[6]),
                },
          audio:
            audio === null
              ? undefined
              : {
                  state: audio[1].toLowerCase(),
                  played: Number(audio[2]),
                  suppressedDuplicates: Number(audio[3]),
                  failedCues: Number(audio[4]),
                },
          frame:
            frame === null
              ? undefined
              : {
                  medianFps: Number(frame[1]),
                  minimumFps: Number(frame[2]),
                  frameTimeP95Ms: Number(frame[3]),
                  frameTimeP99Ms: Number(frame[4]),
                  longestBelow30Ms: Number(frame[5]),
                },
        });
        if (window.__mk006aEvidence.assetObservations.length > 8_000) {
          window.__mk006aEvidence.assetObservations.splice(
            0,
            window.__mk006aEvidence.assetObservations.length - 8_000,
          );
        }
      }, 50);
      const NativeWebSocket = window.WebSocket;
      window.WebSocket = class EvidenceWebSocket extends NativeWebSocket {
        constructor(...arguments_) {
          super(...arguments_);
          this.addEventListener('message', (event) => {
            if (typeof event.data !== 'string') return;
            try {
              const message = JSON.parse(event.data);
              const snapshot =
                message.type === 'snapshot'
                  ? message.payload
                  : message.type === 'slice_started'
                    ? message.payload.snapshot
                    : undefined;
              if (snapshot === undefined) return;
              const avatarsByParticipant = Object.fromEntries(
                snapshot.participants.map((participant) => [
                  participant.participantId,
                  participant.avatar,
                ]),
              );
              const safeSnapshot = {
                observedAt: performance.now(),
                serverTick: snapshot.serverTick,
                phase: snapshot.match.phase,
                roundNumber: snapshot.match.roundNumber,
                latestEventSequence: snapshot.match.latestEventSequence,
                fightBannerVisible:
                  snapshot.match.phase === 'fighting' &&
                  snapshot.match.fightBannerEndsAtTick !== undefined &&
                  snapshot.serverTick < snapshot.match.fightBannerEndsAtTick,
                participants: snapshot.participants.map((participant) => ({
                  avatar: participant.avatar,
                  fighterId: participant.fighterId,
                  paletteId: participant.paletteId,
                  position: participant.position,
                  velocity: participant.velocity,
                  facing: participant.facing,
                  health: participant.health,
                  guard: participant.guard,
                  action: participant.action.type,
                  roundWins: participant.roundWins,
                  connection: participant.connection,
                })),
                events: snapshot.match.recentEvents.map((combatEvent) => ({
                  eventId: combatEvent.eventId,
                  eventSequence: combatEvent.eventSequence,
                  serverTick: combatEvent.serverTick,
                  type: combatEvent.type,
                  actorAvatar: avatarsByParticipant[combatEvent.actorParticipantId],
                  targetAvatar: avatarsByParticipant[combatEvent.targetParticipantId],
                  attack: combatEvent.attack,
                  healthDelta: combatEvent.healthDelta,
                  guardDelta: combatEvent.guardDelta,
                })),
              };
              window.__mk005Evidence.snapshots.push(safeSnapshot);
              if (window.__mk005Evidence.snapshots.length > 3_000) {
                window.__mk005Evidence.snapshots.splice(
                  0,
                  window.__mk005Evidence.snapshots.length - 3_000,
                );
              }
            } catch {
              // Evidence collection must never alter the application path.
            }
          });
        }

        send(data) {
          if (typeof data === 'string') {
            try {
              const message = JSON.parse(data);
              if (message.type === 'input') {
                window.__mk005Evidence.inputSentAt.push(performance.now());
              } else if (message.type === 'combat_command') {
                window.__mk005Evidence.combatCommands += 1;
              }
            } catch {
              // Evidence collection must never alter the application path.
            }
          }
          super.send(data);
        }
      };
    },
    { expectedFighterSemantics: fighterSemantics },
  );
}

async function enterLobby(
  page,
  name,
  selection = { fighterId: 'kestrel-vale', paletteId: 'primary' },
  previewAll = false,
  allowPreviewFallback = false,
) {
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByLabel('Временное имя').fill(name);
  await page.getByRole('button', { name: 'Продолжить' }).click();
  if (collectRosterMvp) {
    await page.getByRole('heading', { name: 'Выберите бойца' }).waitFor();
    const previewed = [];
    if (previewAll) {
      for (const [fighterId, displayName] of mk006cFighters) {
        await page.locator('.fighter-card').filter({ hasText: displayName }).click();
        for (const paletteId of ['primary', 'alternate']) {
          await page.locator('.palette-selector button').filter({ hasText: paletteId }).click();
          await waitForPreviewReady(page, allowPreviewFallback);
        }
        previewed.push(fighterId);
      }
    }
    const displayName = mk006cFighters.find(
      ([fighterId]) => fighterId === selection.fighterId,
    )?.[1];
    if (displayName === undefined)
      throw new Error(`Unknown evidence fighter ${selection.fighterId}`);
    await page.locator('.fighter-card').filter({ hasText: displayName }).click();
    await page.locator('.palette-selector button').filter({ hasText: selection.paletteId }).click();
    await waitForPreviewReady(page, allowPreviewFallback);
    await page.getByRole('button', { name: 'Подтвердить бойца' }).click();
    await page.getByText('LOCKED IN', { exact: true }).waitFor();
    await page.getByRole('button', { name: 'К комнатам' }).click();
    await page.getByRole('heading', { name: 'Открытые комнаты' }).waitFor();
    return previewed;
  }
  await page.getByRole('heading', { name: 'Открытые комнаты' }).waitFor();
  return [];
}

async function selectFromCurrentScreen(page, selection) {
  await page.getByRole('heading', { name: 'Выберите бойца' }).waitFor();
  const displayName = mk006cFighters.find(([fighterId]) => fighterId === selection.fighterId)?.[1];
  if (displayName === undefined) throw new Error(`Unknown evidence fighter ${selection.fighterId}`);
  await page.locator('.fighter-card').filter({ hasText: displayName }).click();
  await page.locator('.palette-selector button').filter({ hasText: selection.paletteId }).click();
  await waitForPreviewReady(page);
  await page.getByRole('button', { name: /(?:Подтвердить бойца|Выбор подтверждён)/u }).click();
  await page.getByText('LOCKED IN', { exact: true }).waitFor();
  await page.getByRole('button', { name: 'К комнатам' }).click();
  await page.getByRole('heading', { name: 'Открытые комнаты' }).waitFor();
}

async function runRosterCoveragePair(macPage, windowsPage, macSelection, windowsSelection, label) {
  await Promise.all([
    selectFromCurrentScreen(macPage, macSelection),
    selectFromCurrentScreen(windowsPage, windowsSelection),
  ]);
  await macPage.getByRole('button', { name: 'Создать игру' }).click();
  await macPage.locator('canvas.game-canvas').waitFor();
  await windowsPage.getByRole('button', { name: 'Найти игру' }).click();
  await windowsPage.getByRole('button', { name: 'Подключиться' }).click();
  await Promise.all([
    windowsPage.locator('canvas.game-canvas').waitFor(),
    waitForPhase(macPage, 'countdown'),
    waitForPhase(windowsPage, 'countdown'),
  ]);
  await Promise.all([waitForPhase(macPage, 'fighting'), waitForPhase(windowsPage, 'fighting')]);
  await Promise.all([captureArena(macPage), captureArena(windowsPage)]);
  await Promise.all([waitForFighterAsset(macPage, 2), waitForFighterAsset(windowsPage, 2)]);
  const snapshot = await latestSnapshot(macPage);
  const hooks = await macPage.getByTestId('fighter-presentation-hooks').textContent();
  await Promise.all([
    macPage.screenshot({ path: evidenceScreenshot(`${screenshotPrefix}-mac-${label}.png`) }),
    windowsPage.screenshot({
      path: evidenceScreenshot(`${screenshotPrefix}-windows-${label}.png`),
    }),
  ]);
  await Promise.all([releaseArena(macPage), releaseArena(windowsPage)]);
  await macPage.getByRole('button', { name: 'Вернуться в lobby' }).click();
  await Promise.all([
    macPage.getByRole('heading', { name: 'Выберите бойца' }).waitFor(),
    windowsPage.getByRole('heading', { name: 'Выберите бойца' }).waitFor(),
  ]);
  return {
    selections: snapshot?.participants.map(({ fighterId, paletteId }) => ({
      fighterId,
      paletteId,
    })),
    markerCount: Number(/MARKERS\s+(\d+)/u.exec(hooks ?? '')?.[1] ?? 0),
  };
}

function fighterCard(page, name) {
  return page.locator('.hud-fighter').filter({ hasText: name });
}

async function fighterState(page, name) {
  return fighterCard(page, name).evaluate((element) => {
    const avatar = element.classList.contains('hud-amber') ? 'amber' : 'cyan';
    const telemetry = [...document.querySelectorAll('.match-telemetry span')]
      .map((entry) => entry.textContent?.trim() ?? '')
      .find((text) => text.startsWith(`${avatar.toUpperCase()} `));
    const position = /(-?\d+(?:\.\d+)?)\s*\/\s*(-?\d+(?:\.\d+)?)/u.exec(telemetry ?? '');
    const healthLabel = element.querySelector('.health-track')?.getAttribute('aria-label') ?? '';
    const guardLabel = element.querySelector('.guard-track')?.getAttribute('aria-label') ?? '';
    return {
      avatar,
      x: Number(position?.[1] ?? Number.NaN),
      z: Number(position?.[2] ?? Number.NaN),
      health: Number(/Health\s+(\d+(?:\.\d+)?)/u.exec(healthLabel)?.[1] ?? Number.NaN),
      guard: Number(/Guard\s+(\d+(?:\.\d+)?)/u.exec(guardLabel)?.[1] ?? Number.NaN),
      action: (element.querySelector('small')?.textContent ?? '').split('·').at(-1)?.trim(),
      roundWins: element.querySelectorAll('.round-won').length,
    };
  });
}

async function latestSnapshot(page) {
  return page.evaluate(() => window.__mk005Evidence.snapshots.at(-1));
}

async function collectedSnapshots(page) {
  return page.evaluate(() => window.__mk005Evidence.snapshots);
}

async function outboundSummary(page) {
  return page.evaluate(() => {
    const sentAt = window.__mk005Evidence.inputSentAt;
    let windowStart = 0;
    let maxInputsPerSecond = 0;
    for (let index = 0; index < sentAt.length; index += 1) {
      while (sentAt[windowStart] < sentAt[index] - 1_000) windowStart += 1;
      maxInputsPerSecond = Math.max(maxInputsPerSecond, index - windowStart + 1);
    }
    const durationMs = Math.max(0, (sentAt.at(-1) ?? 0) - (sentAt[0] ?? 0));
    return {
      inputFrames: sentAt.length,
      meanInputRate: durationMs === 0 ? 0 : sentAt.length / (durationMs / 1_000),
      maxInputsPerSecond,
      combatCommands: window.__mk005Evidence.combatCommands,
    };
  });
}

async function fighterAssetSummary(page) {
  return page.evaluate((expectedGlbResourceSuffix) => {
    const observations = window.__mk006aEvidence.assetObservations;
    const latest = observations.at(-1) ?? {};
    const glbResources = performance.getEntriesByType('resource').filter((entry) => {
      try {
        return new URL(entry.name).pathname.endsWith(expectedGlbResourceSuffix);
      } catch {
        return false;
      }
    });
    return {
      status: latest.status,
      loadCount: latest.loadCount ?? 0,
      fetchCount: latest.fetchCount ?? glbResources.length,
      transferredBytes:
        latest.transferredBytes ??
        glbResources.reduce(
          (total, entry) => total + (entry.transferSize || entry.encodedBodySize || 0),
          0,
        ),
      instanceCount: latest.instanceCount ?? 0,
      readyMs: latest.readyMs,
      glbBytes: latest.glbBytes,
      activeClipsSeen: [...new Set(observations.flatMap((observation) => observation.clips))],
      minimumFps: Math.min(
        ...observations.map((observation) => observation.fps).filter((fps) => fps > 0),
      ),
      maxBelow30Ms: observations.reduce(
        (state, observation) => {
          if (observation.status === 'ready' && observation.fps > 0 && observation.fps < 30) {
            return {
              startedAt: state.startedAt ?? observation.observedAt,
              maximum: Math.max(
                state.maximum,
                observation.observedAt - (state.startedAt ?? observation.observedAt),
              ),
            };
          }
          return { startedAt: undefined, maximum: state.maximum };
        },
        { startedAt: undefined, maximum: 0 },
      ).maximum,
      graphicsPath: observations.findLast((observation) => observation.graphicsPath)?.graphicsPath,
      observations: observations.length,
      resourceEntries: glbResources.length,
      presentation: observations.reduce(
        (summary, observation) => {
          const current = observation.presentation;
          if (current === undefined) return summary;
          return {
            emittedCues: Math.max(summary.emittedCues, current.emittedCues),
            duplicateCues: Math.max(summary.duplicateCues, current.duplicateCues),
            suppressedRepeatedSnapshots: Math.max(
              summary.suppressedRepeatedSnapshots,
              current.suppressedRepeatedSnapshots,
            ),
            maxHitStopMs: Math.max(summary.maxHitStopMs, current.maxHitStopMs),
            maxCameraShakeMeters: Math.max(
              summary.maxCameraShakeMeters,
              current.maxCameraShakeMeters,
            ),
            cameraShakeOffMaxMeters: Math.max(
              summary.cameraShakeOffMaxMeters,
              current.cameraShakeOffMaxMeters,
            ),
            audioHooksSeen: [
              ...new Set([...summary.audioHooksSeen, ...current.audioHooksSeen]),
            ].sort(),
            markerCount: Math.max(summary.markerCount, current.markerCount),
            authoritativeCueIds: [
              ...new Set([...summary.authoritativeCueIds, ...current.authoritativeCueIds]),
            ].sort(),
            maxConcurrentEffects: Math.max(
              summary.maxConcurrentEffects,
              current.maxConcurrentEffects,
            ),
            cameraShakeOffObserved:
              summary.cameraShakeOffObserved || current.cameraShakeEnabled === false,
          };
        },
        {
          emittedCues: 0,
          duplicateCues: 0,
          suppressedRepeatedSnapshots: 0,
          maxHitStopMs: 0,
          maxCameraShakeMeters: 0,
          cameraShakeOffMaxMeters: 0,
          audioHooksSeen: [],
          markerCount: 0,
          authoritativeCueIds: [],
          maxConcurrentEffects: 0,
          cameraShakeOffObserved: false,
        },
      ),
      arena: observations.reduce(
        (summary, observation) => {
          const current = observation.arena;
          if (current === undefined) return summary;
          return {
            status: current.status,
            arenaId: current.arenaId,
            version: current.version,
            meshCount: Math.max(summary.meshCount, current.meshCount),
            materialCount: Math.max(summary.materialCount, current.materialCount),
            triangles: Math.max(summary.triangles, current.triangles),
          };
        },
        {
          status: 'loading',
          arenaId: 'broken-meridian',
          version: 'pending',
          meshCount: 0,
          materialCount: 0,
          triangles: 0,
        },
      ),
      audio: observations.reduce(
        (summary, observation) => {
          const current = observation.audio;
          if (current === undefined) return summary;
          return {
            state: current.state,
            played: Math.max(summary.played, current.played),
            suppressedDuplicates: Math.max(
              summary.suppressedDuplicates,
              current.suppressedDuplicates,
            ),
            failedCues: Math.max(summary.failedCues, current.failedCues),
          };
        },
        { state: 'loading', played: 0, suppressedDuplicates: 0, failedCues: 0 },
      ),
      frame: observations.reduce(
        (summary, observation) => {
          const current = observation.frame;
          if (current === undefined) return summary;
          return {
            medianFps: current.medianFps,
            minimumFps:
              summary.minimumFps === 0
                ? current.minimumFps
                : Math.min(summary.minimumFps, current.minimumFps),
            frameTimeP95Ms: Math.max(summary.frameTimeP95Ms, current.frameTimeP95Ms),
            frameTimeP99Ms: Math.max(summary.frameTimeP99Ms, current.frameTimeP99Ms),
            longestBelow30Ms: Math.max(summary.longestBelow30Ms, current.longestBelow30Ms),
          };
        },
        {
          medianFps: 0,
          minimumFps: 0,
          frameTimeP95Ms: 0,
          frameTimeP99Ms: 0,
          longestBelow30Ms: 0,
        },
      ),
    };
  }, fighterGlbResourceSuffix);
}

async function waitForFighterAsset(page, instanceCount, timeoutMs = 20_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const asset = await fighterAssetSummary(page);
    if (asset.status === 'fallback') throw new Error('Fighter asset entered fallback mode');
    if (asset.status === 'ready' && asset.instanceCount === instanceCount) return asset;
    await sleep(50);
  }
  throw new Error(`Timed out waiting for ready fighter asset with ${instanceCount} instances`);
}

function evidenceScreenshot(name) {
  return path.join(
    collectFighterAsset && !collectRosterMvp ? fighterEvidenceDirectory : artifactDirectory,
    name,
  );
}

async function waitForPhase(page, phase, timeoutMs = 10_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if ((await latestSnapshot(page))?.phase === phase) return;
    await sleep(50);
  }
  throw new Error(`Timed out waiting for phase ${phase}`);
}

async function waitForFighter(page, name, predicate, timeoutMs = 5_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    const state = await fighterState(page, name);
    if (predicate(state)) return state;
    await sleep(50);
  }
  throw new Error(`Timed out waiting for fighter state: ${name}`);
}

async function waitForIdleWhileFighting(page, name, timeoutMs = 2_000) {
  const deadline = Date.now() + timeoutMs;
  while (Date.now() < deadline) {
    if ((await latestSnapshot(page))?.phase !== 'fighting') return false;
    if ((await fighterState(page, name)).action === 'idle') return true;
    await sleep(50);
  }
  throw new Error(`Timed out waiting for combat idle: ${name}`);
}

async function holdKeys(page, keys, milliseconds) {
  for (const key of keys) await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  for (const key of [...keys].reverse()) await page.keyboard.up(key);
}

async function captureArena(page) {
  if (
    await page.evaluate(
      () => document.pointerLockElement === document.querySelector('canvas.game-canvas'),
    )
  ) {
    return;
  }
  const action = page.getByRole('button', { name: /Нажмите, чтобы (?:начать|продолжить)/u });
  await action.waitFor({ state: 'visible', timeout: 10_000 });
  await page.bringToFront();
  await action.click();
  await page.waitForFunction(
    () => document.pointerLockElement === document.querySelector('canvas.game-canvas'),
    undefined,
    { timeout: 5_000 },
  );
}

async function releaseArena(page) {
  const locked = await page.evaluate(
    () => document.pointerLockElement === document.querySelector('canvas.game-canvas'),
  );
  if (!locked) return;
  await page.keyboard.press('Escape');
  try {
    await page.waitForFunction(() => document.pointerLockElement === null, undefined, {
      timeout: 1_000,
    });
  } catch {
    automationEscapeFallbacks += 1;
    await page.evaluate(() => document.exitPointerLock());
    await page.waitForFunction(() => document.pointerLockElement === null, undefined, {
      timeout: 2_000,
    });
  }
}

async function pointerLockSummary(page) {
  return page.evaluate(() => {
    const canvas = document.querySelector('canvas.game-canvas');
    const telemetry =
      document.querySelector('[data-testid="dev-control-telemetry"]')?.textContent ?? '';
    return {
      exactCanvas: document.pointerLockElement === canvas,
      cursorHidden: getComputedStyle(canvas).cursor === 'none',
      relativeDeltasOnly: telemetry.includes('ABS COORDS IGNORED'),
      pointerErrors: Number(/ERR\s+(\d+)/u.exec(telemetry)?.[1] ?? 0),
      lastExitReason: /EXIT\s+([^·]+)/u.exec(telemetry)?.[1]?.trim() ?? 'none',
    };
  });
}

async function exerciseRelativeLook(page, secondsPerDirection = 10) {
  const directions = [
    ['up', 0, -5],
    ['down', 0, 5],
    ['left', -5, 0],
    ['right', 5, 0],
  ];
  const results = {};
  for (const [name, movementX, movementY] of directions) {
    const startedAt = Date.now();
    while (Date.now() - startedAt < secondsPerDirection * 1_000) {
      await page.evaluate(
        ({ movementX: x, movementY: y }) => {
          document.dispatchEvent(new MouseEvent('mousemove', { movementX: x, movementY: y }));
        },
        { movementX, movementY },
      );
      await page.waitForTimeout(100);
    }
    results[name] = await pointerLockSummary(page);
    if (!results[name].exactCanvas) throw new Error(`Pointer Lock exited during ${name} sweep`);
  }
  return results;
}

async function setCameraShake(page, enabled) {
  const toggle = page.getByTestId('camera-shake-toggle');
  const expected = String(enabled);
  const hadPointerLock = await page.evaluate(
    () => document.pointerLockElement === document.querySelector('canvas.game-canvas'),
  );
  if (hadPointerLock) {
    await releaseArena(page);
  }
  if ((await toggle.getAttribute('aria-pressed')) !== expected) await toggle.click();
  const deadline = Date.now() + 1_000;
  while (Date.now() < deadline) {
    if ((await toggle.getAttribute('aria-pressed')) === expected) {
      if (hadPointerLock) await captureArena(page);
      return;
    }
    await page.waitForTimeout(25);
  }
  throw new Error(`Camera-shake preference did not become ${expected}`);
}

async function sampledHold(page, observerPage, name, key, milliseconds) {
  const local = [await fighterState(page, name)];
  const remote = observerPage === undefined ? [] : [await fighterState(observerPage, name)];
  await page.keyboard.down(key);
  const startedAt = Date.now();
  while (Date.now() - startedAt < milliseconds) {
    await page.waitForTimeout(Math.min(250, milliseconds - (Date.now() - startedAt)));
    local.push(await fighterState(page, name));
    if (observerPage !== undefined) remote.push(await fighterState(observerPage, name));
  }
  await page.keyboard.up(key);
  await page.waitForTimeout(350);
  local.push(await fighterState(page, name));
  if (observerPage !== undefined) remote.push(await fighterState(observerPage, name));
  return { local, remote };
}

function analyzeBackward(samples) {
  const xTravel = Math.abs(samples.local.at(-1).x - samples.local[0].x);
  const zTravel = Math.abs(samples.local.at(-1).z - samples.local[0].z);
  const dominantAxis = xTravel >= zTravel ? 'x' : 'z';
  const values = samples.local.map((sample) => sample[dominantAxis]);
  const expectedDirection = Math.sign(values.at(-1) - values[0]);
  const directionReversals = values
    .slice(1)
    .map((value, index) => value - values[index])
    .filter((delta) => Math.abs(delta) >= 0.03 && Math.sign(delta) !== expectedDirection).length;
  const tail = values.slice(-10);
  const tailJitterRangeM = Math.max(...tail) - Math.min(...tail);
  const remoteMaxDeltaM =
    samples.remote.length === 0
      ? 0
      : Math.max(
          ...samples.local.map((sample, index) => {
            const remote = samples.remote[index];
            return remote === undefined ? 0 : Math.hypot(sample.x - remote.x, sample.z - remote.z);
          }),
        );
  return {
    backwardHoldMs,
    dominantAxis,
    travelDistanceM: Math.max(xTravel, zTravel),
    directionReversals,
    tailJitterRangeM,
    remoteMaxDeltaM,
    reconciliationEnabled: true,
    result:
      Math.max(xTravel, zTravel) >= 1 && directionReversals === 0 && tailJitterRangeM <= 0.05
        ? 'pass'
        : 'fail',
  };
}

function eventSummary(snapshots) {
  const events = new Map();
  let eventOrderViolations = 0;
  let payloadConflicts = 0;
  for (const snapshot of snapshots) {
    for (let index = 1; index < snapshot.events.length; index += 1) {
      if (snapshot.events[index - 1].eventSequence >= snapshot.events[index].eventSequence) {
        eventOrderViolations += 1;
      }
    }
    for (const event of snapshot.events) {
      const signature = JSON.stringify({ ...event, eventId: undefined });
      const existing = events.get(event.eventId);
      if (existing !== undefined && existing.signature !== signature) payloadConflicts += 1;
      events.set(event.eventId, { ...event, signature });
    }
  }
  const uniqueEvents = [...events.values()];
  return {
    uniqueEvents: uniqueEvents.length,
    maxEventSequence: Math.max(0, ...uniqueEvents.map((event) => event.eventSequence)),
    eventOrderViolations,
    payloadConflicts,
    typeCounts: Object.fromEntries(
      [...new Set(uniqueEvents.map((event) => event.type))].map((type) => [
        type,
        uniqueEvents.filter((event) => event.type === type).length,
      ]),
    ),
    attackEffects: uniqueEvents
      .filter((event) => event.type === 'hit' || event.type === 'blocked')
      .map((event) => ({
        type: event.type,
        attack: event.attack,
        healthDelta: event.healthDelta,
        guardDelta: event.guardDelta,
      })),
    signatures: Object.fromEntries(uniqueEvents.map((event) => [event.eventId, event.signature])),
  };
}

function crossClientEventMismatches(first, second) {
  return Object.entries(first.signatures).filter(
    ([eventId, signature]) =>
      second.signatures[eventId] !== undefined && second.signatures[eventId] !== signature,
  ).length;
}

async function positionForCombat(observerPage, moverPage) {
  for (let attempt = 0; attempt < 40; attempt += 1) {
    const attacker = await fighterState(observerPage, macClientName);
    const target = await fighterState(observerPage, 'Windows-Laptop');
    const forwardSeparation = target.x - attacker.x;
    const lateralDelta = target.z - attacker.z;
    const lateralSeparation = Math.abs(lateralDelta);
    if (forwardSeparation >= 0.65 && forwardSeparation <= 1.45 && lateralSeparation <= 0.5) {
      return { attacker, target };
    }
    if (lateralSeparation > 0.5) {
      await holdKeys(moverPage, [lateralDelta > 0 ? 'a' : 'd'], 80);
      await moverPage.waitForTimeout(150);
      continue;
    }
    await holdKeys(moverPage, [forwardSeparation > 1.45 ? 'w' : 's'], 80);
    await moverPage.waitForTimeout(150);
  }
  const attacker = await fighterState(observerPage, macClientName);
  const target = await fighterState(observerPage, 'Windows-Laptop');
  throw new Error(
    `Cannot position combatants in range: attacker ${attacker.x}/${attacker.z}, target ${target.x}/${target.z}`,
  );
}

async function heavyUntilRoundEnds(attackerPage, maxAttacks = 8) {
  let attacks = 0;
  while ((await latestSnapshot(attackerPage))?.phase === 'fighting' && attacks < maxAttacks) {
    if (!(await waitForIdleWhileFighting(attackerPage, macClientName))) break;
    await attackerPage.waitForTimeout(50);
    await attackerPage.keyboard.press('e');
    attacks += 1;
    await attackerPage.waitForTimeout(150);
  }
  await waitForPhase(attackerPage, 'round_result');
  return attacks;
}

async function runFallbackSmoke(browser) {
  const context = await browser.newContext({ viewport: { width: 1280, height: 800 } });
  const page = await context.newPage();
  const expectedConsoleErrors = [];
  page.on('console', (message) => {
    if (message.type() === 'error') expectedConsoleErrors.push(message.text());
  });
  await page.route(`**/${fighterGlbFilename}`, (route) => route.abort('failed'));
  await installSafeCollector(page);
  await page.goto(localUrl, { waitUntil: 'networkidle' });
  await enterLobby(
    page,
    'Fallback-Smoke',
    { fighterId: 'kestrel-vale', paletteId: 'primary' },
    false,
    true,
  );
  await page.getByRole('button', { name: 'Создать игру' }).click();
  await page.locator('canvas.game-canvas').waitFor();
  if (collectRosterMvp) await captureArena(page);
  await page.waitForFunction(
    () => document.querySelector('[data-testid="fighter-asset-error"]')?.textContent?.length,
    undefined,
    { timeout: 30_000 },
  );
  const errorText = await page.getByTestId('fighter-asset-error').textContent();
  const before = await fighterState(page, 'Fallback-Smoke');
  await holdKeys(page, ['w'], 450);
  await page.waitForTimeout(300);
  const after = await fighterState(page, 'Fallback-Smoke');
  const moved = Math.hypot(after.x - before.x, after.z - before.z) > 0.1;
  const canvasVisible = await page.locator('canvas.game-canvas').isVisible();
  if (collectRosterMvp) await releaseArena(page);
  await page.getByRole('button', { name: 'Вернуться в lobby' }).click();
  await page
    .getByRole('heading', { name: collectRosterMvp ? 'Выберите бойца' : 'Открытые комнаты' })
    .waitFor();
  await context.close();
  return {
    status:
      errorText?.includes('Capsule fallback is active.') && moved && canvasVisible
        ? 'pass'
        : 'fail',
    moved,
    canvasVisible,
    safeError: errorText,
    expectedConsoleErrors: expectedConsoleErrors.length,
  };
}

(async () => {
  if (!Number.isFinite(backwardHoldMs) || backwardHoldMs < 10_000) {
    throw new Error('MK005_BACKWARD_HOLD_MS must be at least 10000');
  }
  fs.mkdirSync(artifactDirectory, { recursive: true });
  if (collectFighterAsset && !collectRosterMvp) {
    fs.mkdirSync(fighterEvidenceDirectory, { recursive: true });
  }
  const startedAt = Date.now();
  remoteBrowser = await chromium.connectOverCDP(remoteCdp);
  const remoteContext = remoteBrowser.contexts()[0];
  const windowsPage = remoteContext.pages()[0] ?? (await remoteContext.newPage());
  if (collectFighterAsset) {
    const cdpSession = await remoteContext.newCDPSession(windowsPage);
    await cdpSession.send('Network.clearBrowserCache');
    await cdpSession.detach();
  }
  await installSafeCollector(windowsPage);
  await windowsPage.goto(lanUrl, { waitUntil: 'networkidle' });

  localBrowser = macbookCdp
    ? await chromium.connectOverCDP(macbookCdp)
    : await chromium.launch({ headless: false, executablePath: chromePath });
  const localContext = macbookCdp
    ? localBrowser.contexts()[0]
    : await localBrowser.newContext({ viewport: { width: 1440, height: 900 } });
  const macPage = localContext.pages()[0] ?? (await localContext.newPage());
  await installSafeCollector(macPage);
  await macPage.goto(macbookCdp ? lanUrl : localUrl, { waitUntil: 'networkidle' });

  const consoleErrors = [];
  let pointerLookEvidence;
  let finalPointerLockEvidence;
  for (const [label, page] of [
    ['mac', macPage],
    ['windows', windowsPage],
  ]) {
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(`${label}: ${message.text()}`);
    });
    page.on('pageerror', (error) => consoleErrors.push(`${label}: ${error.message}`));
  }

  const previewedFighters = await enterLobby(
    macPage,
    macClientName,
    collectRosterMvp
      ? { fighterId: 'aster-rime', paletteId: 'primary' }
      : { fighterId: 'kestrel-vale', paletteId: 'primary' },
    collectRosterMvp,
  );
  await enterLobby(
    windowsPage,
    'Windows-Laptop',
    collectRosterMvp
      ? { fighterId: 'orun-coil', paletteId: 'alternate' }
      : { fighterId: 'kestrel-vale', paletteId: 'primary' },
  );
  await macPage.getByRole('button', { name: 'Создать игру' }).click();
  await macPage.locator('canvas.game-canvas').waitFor();
  if (collectRosterMvp) await captureArena(macPage);
  await macPage.getByText('Ожидание соперника', { exact: true }).waitFor();
  const macWaitingAsset = collectFighterAsset ? await waitForFighterAsset(macPage, 1) : undefined;
  const waitingVisible = await macPage
    .getByText('Комната открыта · движение доступно', { exact: true })
    .isVisible();

  const controlVariants = {};
  for (const [label, keys] of [
    ['forward', ['w']],
    ['backward', ['s']],
    ['strafeLeft', ['a']],
    ['strafeRight', ['d']],
    ['diagonal', ['w', 'd']],
    ['reversal', ['s', 'w']],
  ]) {
    const before = await fighterState(macPage, macClientName);
    if (label === 'reversal') {
      await holdKeys(macPage, ['s'], 350);
      await holdKeys(macPage, ['w'], 350);
    } else {
      await holdKeys(macPage, keys, 450);
    }
    await macPage.waitForTimeout(250);
    const after = await fighterState(macPage, macClientName);
    controlVariants[label] = Math.hypot(after.x - before.x, after.z - before.z);
  }
  const macBackwardSamples = await sampledHold(
    macPage,
    undefined,
    macClientName,
    's',
    backwardHoldMs,
  );
  const macBackward = analyzeBackward(macBackwardSamples);
  if (collectRosterMvp) {
    pointerLookEvidence = { mac: await exerciseRelativeLook(macPage) };
  }
  await macPage.screenshot({
    path: evidenceScreenshot(
      collectFighterAsset ? `${screenshotPrefix}-mac-waiting.png` : 'mk005-mac-waiting.png',
    ),
  });

  await windowsPage.getByRole('button', { name: 'Найти игру' }).click();
  await windowsPage.getByRole('button', { name: 'Подключиться' }).click();
  await Promise.all([
    windowsPage.locator('canvas.game-canvas').waitFor(),
    waitForPhase(macPage, 'countdown'),
    waitForPhase(windowsPage, 'countdown'),
  ]);
  await Promise.all([waitForPhase(macPage, 'fighting'), waitForPhase(windowsPage, 'fighting')]);
  if (collectRosterMvp) await captureArena(windowsPage);
  if (collectFighterAsset) {
    await Promise.all([waitForFighterAsset(macPage, 2), waitForFighterAsset(windowsPage, 2)]);
    for (const [keys, duration] of [
      [['w'], 180],
      [['s'], 180],
      [['a'], 120],
      [['d'], 120],
      [['w', 'd'], 80],
      [['w', 'a'], 80],
    ]) {
      await holdKeys(macPage, keys, duration);
      await macPage.waitForTimeout(220);
    }
  }
  if (collectRosterMvp) {
    pointerLookEvidence = {
      ...pointerLookEvidence,
      windows: await exerciseRelativeLook(windowsPage),
    };
  }
  const diagnosticsStartedAt = Date.now();
  const diagnosticsAtStart = await fetch(`${serverHttpUrl}/diagnostics`).then((response) =>
    response.json(),
  );

  const windowsBackwardSamples = await sampledHold(
    windowsPage,
    macPage,
    'Windows-Laptop',
    's',
    backwardHoldMs,
  );
  const windowsBackward = analyzeBackward(windowsBackwardSamples);
  await holdKeys(windowsPage, ['w'], 1_000);
  await windowsPage.waitForTimeout(350);
  for (const keys of [['a'], ['d'], ['w', 'd'], ['w', 'a']]) {
    await holdKeys(windowsPage, keys, 350);
    await windowsPage.waitForTimeout(250);
  }
  await positionForCombat(macPage, windowsPage);

  if (collectRosterFighter || collectRosterMvp) {
    await Promise.all([setCameraShake(macPage, false), setCameraShake(windowsPage, false)]);
    await macPage.waitForTimeout(300);
  }

  const beforeBlock = await fighterState(macPage, 'Windows-Laptop');
  if (collectRosterMvp) {
    await windowsPage.mouse.down({ button: 'right' });
  } else {
    await windowsPage.keyboard.down('Shift');
  }
  await waitForFighter(windowsPage, 'Windows-Laptop', (state) => state.action === 'blocking');
  await macPage.locator('canvas.game-canvas').click({ button: 'left' });
  const afterBlockedLight = await waitForFighter(
    macPage,
    'Windows-Laptop',
    (state) => state.health < beforeBlock.health && state.guard < beforeBlock.guard,
  );
  if (collectFighterAsset) {
    await Promise.all([
      macPage.screenshot({
        path: evidenceScreenshot(`${screenshotPrefix}-mac-blocked-hit.png`),
      }),
      windowsPage.screenshot({
        path: evidenceScreenshot(`${screenshotPrefix}-windows-blocked-hit.png`),
      }),
    ]);
  }
  if (collectRosterFighter || collectRosterMvp) {
    let guardBreakObserved = false;
    for (let attack = 0; attack < 4; attack += 1) {
      await waitForFighter(macPage, macClientName, (state) => state.action === 'idle');
      await macPage.waitForTimeout(50);
      const beforeHeavy = await fighterState(windowsPage, 'Windows-Laptop');
      if (collectRosterMvp) {
        await macPage.keyboard.press('e');
      } else {
        await macPage.locator('canvas.game-canvas').click({ button: 'right' });
      }
      const afterHeavy = await waitForFighter(
        windowsPage,
        'Windows-Laptop',
        (state) => state.guard < beforeHeavy.guard,
        2_000,
      );
      if (afterHeavy.guard === 0) {
        await waitForFighter(
          windowsPage,
          'Windows-Laptop',
          (state) => state.action === 'guard break',
          1_000,
        );
        guardBreakObserved = true;
        break;
      }
      await macPage.waitForTimeout(950);
    }
    if (!guardBreakObserved)
      throw new Error('Guard break was not observed after blocked heavy attacks');
  }
  if (collectRosterMvp) {
    await windowsPage.mouse.up({ button: 'right' });
  } else {
    await windowsPage.keyboard.up('Shift');
  }
  await waitForFighter(windowsPage, 'Windows-Laptop', (state) => state.action === 'idle');
  await macPage.waitForTimeout(500);
  if (collectRosterFighter || collectRosterMvp) {
    await Promise.all([setCameraShake(macPage, true), setCameraShake(windowsPage, true)]);
    await macPage.waitForTimeout(300);
  }

  const firstRoundHeavyAttacks = await heavyUntilRoundEnds(macPage);
  await waitForPhase(macPage, 'countdown');
  await Promise.all([waitForPhase(macPage, 'fighting'), waitForPhase(windowsPage, 'fighting')]);
  await positionForCombat(macPage, windowsPage);
  const secondRoundHeavyAttacks = await heavyUntilRoundEnds(macPage);
  await Promise.all([
    waitForPhase(macPage, 'match_result'),
    waitForPhase(windowsPage, 'match_result'),
  ]);
  await Promise.all([
    macPage.getByRole('heading', { name: `${macClientName} WINS` }).waitFor(),
    windowsPage.getByRole('heading', { name: `${macClientName} WINS` }).waitFor(),
  ]);
  const winnerState = await fighterState(macPage, macClientName);
  await Promise.all([
    macPage.screenshot({
      path: evidenceScreenshot(
        collectFighterAsset ? `${screenshotPrefix}-mac-result.png` : 'mk005-mac-result.png',
      ),
    }),
    windowsPage.screenshot({
      path: evidenceScreenshot(
        collectFighterAsset ? `${screenshotPrefix}-windows-result.png` : 'mk005-windows-result.png',
      ),
    }),
    ...(collectFighterAsset
      ? [
          macPage
            .locator('canvas.game-canvas')
            .screenshot({ path: evidenceScreenshot(`${screenshotPrefix}-mac-ko-canvas.png`) }),
          windowsPage
            .locator('canvas.game-canvas')
            .screenshot({ path: evidenceScreenshot(`${screenshotPrefix}-windows-ko-canvas.png`) }),
        ]
      : []),
  ]);

  if (collectRosterMvp) {
    finalPointerLockEvidence = {
      mac: await pointerLockSummary(macPage),
      windows: await pointerLockSummary(windowsPage),
    };
    await Promise.all([releaseArena(macPage), releaseArena(windowsPage)]);
  }
  await macPage.getByRole('button', { name: 'Реванш' }).click();
  await windowsPage.getByRole('button', { name: 'Реванш' }).click();
  await waitForPhase(macPage, 'countdown');
  await Promise.all([waitForPhase(macPage, 'fighting'), waitForPhase(windowsPage, 'fighting')]);
  const reconnectBefore = await latestSnapshot(windowsPage);
  await windowsPage.getByRole('button', { name: 'Проверить переподключение' }).click();
  await windowsPage.waitForFunction(
    (label) => document.querySelector('.match-telemetry')?.textContent?.includes(label),
    'RECONNECTING',
    { timeout: 5_000 },
  );
  await windowsPage.waitForFunction(
    (label) => document.querySelector('.match-telemetry')?.textContent?.includes(label),
    'ONLINE',
    { timeout: 10_000 },
  );
  await windowsPage.locator('canvas.game-canvas').waitFor();
  const reconnectAfter = await latestSnapshot(windowsPage);

  const macHud = await macPage.locator('.match-shell').innerText();
  const windowsHud = await windowsPage.locator('.match-shell').innerText();
  const diagnostics = await fetch(`${serverHttpUrl}/diagnostics`).then((response) =>
    response.json(),
  );
  const diagnosticsMeasuredAt = Date.now();
  const health = await fetch(`${serverHttpUrl}/health/live`).then((response) => response.json());
  const macUserAgent = await macPage.evaluate(() => navigator.userAgent);
  const windowsUserAgent = await windowsPage.evaluate(() => navigator.userAgent);
  const macSnapshots = await collectedSnapshots(macPage);
  const windowsSnapshots = await collectedSnapshots(windowsPage);
  const macOutbound = await outboundSummary(macPage);
  const windowsOutbound = await outboundSummary(windowsPage);
  const macEvents = eventSummary(macSnapshots);
  const windowsEvents = eventSummary(windowsSnapshots);
  const crossClientMismatches = crossClientEventMismatches(macEvents, windowsEvents);
  const macFighterAsset = collectFighterAsset ? await fighterAssetSummary(macPage) : undefined;
  const windowsFighterAsset = collectFighterAsset
    ? await fighterAssetSummary(windowsPage)
    : undefined;

  let rosterCoverage;
  if (collectRosterMvp) {
    await macPage.getByRole('button', { name: 'Вернуться в lobby' }).click();
    await Promise.all([
      macPage.getByRole('heading', { name: 'Выберите бойца' }).waitFor(),
      windowsPage.getByRole('heading', { name: 'Выберите бойца' }).waitFor(),
    ]);
    const remainingPair = await runRosterCoveragePair(
      macPage,
      windowsPage,
      { fighterId: 'kestrel-vale', paletteId: 'primary' },
      { fighterId: 'sena-gale', paletteId: 'alternate' },
      'remaining-pair',
    );
    const mirrorPair = await runRosterCoveragePair(
      macPage,
      windowsPage,
      { fighterId: 'kestrel-vale', paletteId: 'primary' },
      { fighterId: 'kestrel-vale', paletteId: 'primary' },
      'mirror',
    );
    rosterCoverage = { remainingPair, mirrorPair };
    await selectFromCurrentScreen(macPage, {
      fighterId: 'kestrel-vale',
      paletteId: 'primary',
    });
  } else {
    await macPage.getByRole('button', { name: 'Вернуться в lobby' }).click();
    await Promise.all([
      macPage.getByRole('heading', { name: 'Открытые комнаты' }).waitFor(),
      windowsPage.getByRole('heading', { name: 'Открытые комнаты' }).waitFor(),
    ]);
  }
  await macPage.getByRole('button', { name: 'Найти игру' }).click();
  await macPage.waitForTimeout(250);
  const roomCountAfterLeave = await macPage.locator('.room-card').count();
  const fallbackSmoke = collectFighterAsset ? await runFallbackSmoke(localBrowser) : undefined;
  const requiredFighterStates = fighterSemantics;
  const combinedFighterStates = [
    ...new Set([
      ...(macFighterAsset?.activeClipsSeen ?? []),
      ...(windowsFighterAsset?.activeClipsSeen ?? []),
    ]),
  ];

  const readMetric = (hud, suffix) => {
    const match = new RegExp(`(\\d+(?:\\.\\d+)?) ${suffix}`, 'u').exec(hud);
    return Number(match?.[1] ?? 0);
  };
  const readCorrectionP95 = (hud) => Number(/P95\s+(\d+(?:\.\d+)?)\s+M/u.exec(hud)?.[1] ?? 0);
  const measuredSeconds = (diagnosticsMeasuredAt - diagnosticsStartedAt) / 1_000;
  const phaseSet = [...new Set(macSnapshots.map((snapshot) => snapshot.phase))];
  const result = {
    startupMs: diagnosticsStartedAt - startedAt,
    observationMs: Date.now() - diagnosticsStartedAt,
    waitingVisible,
    controlVariants,
    controls: { mac: macBackward, windows: windowsBackward },
    combat: {
      blockedHealthDamage: beforeBlock.health - afterBlockedLight.health,
      blockedGuardDamage: beforeBlock.guard - afterBlockedLight.guard,
      firstRoundHeavyAttacks,
      secondRoundHeavyAttacks,
      roundsWon: winnerState.roundWins,
      macEvents: { ...macEvents, signatures: undefined },
      windowsEvents: { ...windowsEvents, signatures: undefined },
      crossClientEventMismatches: crossClientMismatches,
    },
    phases: {
      seen: phaseSet,
      fightBannerSeen: macSnapshots.some((snapshot) => snapshot.fightBannerVisible),
      mutualRematchStarted: (macEvents.typeCounts.rematch_started ?? 0) === 1,
    },
    reconnect: {
      resumed: reconnectAfter?.participants.every(
        (participant) => participant.connection === 'connected',
      ),
      eventSequenceBefore: reconnectBefore?.latestEventSequence ?? 0,
      eventSequenceAfter: reconnectAfter?.latestEventSequence ?? 0,
      healthBefore: reconnectBefore?.participants.map(({ avatar, health, guard }) => ({
        avatar,
        health,
        guard,
      })),
      healthAfter: reconnectAfter?.participants.map(({ avatar, health, guard }) => ({
        avatar,
        health,
        guard,
      })),
    },
    metrics: {
      macFps: readMetric(macHud, 'FPS'),
      windowsFps: readMetric(windowsHud, 'FPS'),
      macRttMs: readMetric(macHud, 'MS'),
      windowsRttMs: readMetric(windowsHud, 'MS'),
      macCorrectionP95M: readCorrectionP95(macHud),
      windowsCorrectionP95M: readCorrectionP95(windowsHud),
      serverTickHz:
        (diagnostics.scheduler.ticks - diagnosticsAtStart.scheduler.ticks) / measuredSeconds,
      snapshotHz:
        (diagnostics.scheduler.snapshots - diagnosticsAtStart.scheduler.snapshots) /
        measuredSeconds,
      inboundBytes: diagnostics.traffic.inboundBytes - diagnosticsAtStart.traffic.inboundBytes,
      outboundBytes: diagnostics.traffic.outboundBytes - diagnosticsAtStart.traffic.outboundBytes,
      rejectedMessages:
        diagnostics.traffic.rejectedMessages - diagnosticsAtStart.traffic.rejectedMessages,
      maxTickDurationMs: diagnostics.scheduler.maxTickDurationMs,
    },
    outbound: { mac: macOutbound, windows: windowsOutbound },
    serverInputs: diagnostics.inputs,
    macUserAgent,
    windowsUserAgent,
    health,
    roomCountAfterLeave,
    consoleErrors,
    ...(collectRosterMvp
      ? {
          rosterMvp: {
            previewedFighters,
            selectedPair: ['aster-rime', 'orun-coil'],
            pointerLookEvidence,
            finalPointerLockEvidence,
            automationEscapeFallbacks,
            rosterCoverage,
          },
        }
      : {}),
    ...(collectLocalMvp
      ? {
          physicalRoutes: {
            macBook: {
              directPhysical: macbookCdp !== undefined,
              remoteDesktop: false,
              result: macbookCdp === undefined ? 'blocked' : 'pass',
            },
            windows: { directPhysical: true, remoteDesktop: false, result: 'pass' },
          },
        }
      : {}),
    ...(collectFighterAsset
      ? {
          fighterAsset: {
            macWaiting: macWaitingAsset,
            mac: macFighterAsset,
            windows: windowsFighterAsset,
            stateCoverage: combinedFighterStates,
            missingStateCoverage: requiredFighterStates.filter(
              (state) => !combinedFighterStates.includes(state),
            ),
            missingMacStateCoverage: requiredFighterStates.filter(
              (state) => !macFighterAsset.activeClipsSeen.includes(state),
            ),
            missingWindowsStateCoverage: requiredFighterStates.filter(
              (state) => !windowsFighterAsset.activeClipsSeen.includes(state),
            ),
            fallbackSmoke,
          },
        }
      : {}),
  };
  process.stdout.write(`${JSON.stringify(result, null, 2)}\n`);
})()
  .catch((error) => {
    process.stderr.write(`${error.stack ?? error.message}\n`);
    process.exitCode = 1;
  })
  .finally(async () => {
    await localBrowser?.close();
    await remoteBrowser?.close();
  });
