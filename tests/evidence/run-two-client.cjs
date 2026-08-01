const { chromium } = require('playwright');

const remoteCdp = process.env.MK004_WINDOWS_CDP ?? 'http://127.0.0.1:9223';
const localUrl = process.env.MK004_LOCAL_URL ?? 'http://127.0.0.1:5173';
const lanUrl = process.env.MK004_LAN_URL ?? 'http://192.168.1.72:5173';
const observationMs = Number(process.env.MK004_OBSERVATION_MS ?? 120_000);
const chromePath = '/Applications/Google Chrome.app/Contents/MacOS/Google Chrome';
let remoteBrowser;
let localBrowser;

function positions(page) {
  return page.locator('.participant').evaluateAll((elements) =>
    Object.fromEntries(
      elements.map((element) => {
        const text = element.textContent ?? '';
        const name = element.querySelector('strong')?.textContent ?? 'unknown';
        const match = /x\s+(-?\d+(?:\.\d+)?)\s+·\s+z\s+(-?\d+(?:\.\d+)?)/u.exec(text);
        return [name, { x: Number(match?.[1]), z: Number(match?.[2]), text }];
      }),
    ),
  );
}

function changed(before, after, name) {
  const a = before[name];
  const b = after[name];
  return a !== undefined && b !== undefined && Math.hypot(a.x - b.x, a.z - b.z) >= 0.05;
}

async function enterLobby(page, name) {
  await page.goto(page.url(), { waitUntil: 'networkidle' });
  await page.evaluate(() => sessionStorage.clear());
  await page.reload({ waitUntil: 'networkidle' });
  await page.getByLabel('Временное имя').fill(name);
  await page.getByRole('button', { name: 'Продолжить' }).click();
  await page.getByRole('heading', { name: 'Открытые комнаты' }).waitFor();
}

async function hold(page, key, milliseconds) {
  await page.keyboard.down(key);
  await page.waitForTimeout(milliseconds);
  await page.keyboard.up(key);
}

(async () => {
  const startedAt = Date.now();
  remoteBrowser = await chromium.connectOverCDP(remoteCdp);
  const remoteContext = remoteBrowser.contexts()[0];
  const windowsPage = remoteContext.pages()[0] ?? (await remoteContext.newPage());
  await windowsPage.goto(lanUrl, { waitUntil: 'networkidle' });

  localBrowser = await chromium.launch({ headless: false, executablePath: chromePath });
  const localContext = await localBrowser.newContext({ viewport: { width: 1440, height: 900 } });
  const macPage = await localContext.newPage();
  await macPage.goto(localUrl, { waitUntil: 'networkidle' });

  const consoleErrors = [];
  for (const [label, page] of [
    ['mac', macPage],
    ['windows', windowsPage],
  ]) {
    page.on('console', (message) => {
      if (message.type() === 'error') consoleErrors.push(`${label}: ${message.text()}`);
    });
    page.on('pageerror', (error) => consoleErrors.push(`${label}: ${error.message}`));
  }

  await enterLobby(macPage, 'Mac-Mini');
  await enterLobby(windowsPage, 'Windows-Laptop');
  await macPage.getByRole('button', { name: 'Создать игру' }).click();
  await macPage.getByRole('heading', { name: 'Ожидание второго игрока' }).waitFor();
  await windowsPage.getByRole('button', { name: 'Найти игру' }).click();
  await windowsPage.getByRole('button', { name: 'Подключиться' }).click();
  await Promise.all([
    macPage.locator('canvas.game-canvas').waitFor(),
    windowsPage.locator('canvas.game-canvas').waitFor(),
  ]);
  await Promise.all([
    macPage.getByText('Соединение активно').waitFor(),
    windowsPage.getByText('Соединение активно').waitFor(),
  ]);
  await macPage.waitForTimeout(2_000);
  const diagnosticsStartedAt = Date.now();
  const diagnosticsAtStart = await fetch('http://127.0.0.1:3001/diagnostics').then((response) =>
    response.json(),
  );

  const beforeMacMove = await positions(windowsPage);
  await hold(macPage, 'w', 1_000);
  await windowsPage.waitForTimeout(500);
  const afterMacMove = await positions(windowsPage);
  if (!changed(beforeMacMove, afterMacMove, 'Mac-Mini')) {
    throw new Error('Windows did not observe Mac movement');
  }

  const beforeWindowsMove = await positions(macPage);
  await hold(windowsPage, 'd', 1_000);
  await macPage.waitForTimeout(500);
  const afterWindowsMove = await positions(macPage);
  if (!changed(beforeWindowsMove, afterWindowsMove, 'Windows-Laptop')) {
    throw new Error('Mac did not observe Windows movement');
  }

  await macPage.screenshot({ path: 'output/playwright/mk004-mac-active.png' });
  await windowsPage.screenshot({ path: 'output/playwright/mk004-windows-active.png' });

  const observationStartedAt = Date.now();
  let direction = 0;
  while (Date.now() - observationStartedAt < observationMs) {
    const keys = ['w', 'd', 's', 'a'];
    const macKey = keys[direction % keys.length];
    const windowsKey = keys[(direction + 1) % keys.length];
    await Promise.all([macPage.keyboard.down(macKey), windowsPage.keyboard.down(windowsKey)]);
    await macPage.waitForTimeout(
      Math.min(5_000, observationMs - (Date.now() - observationStartedAt)),
    );
    await Promise.all([macPage.keyboard.up(macKey), windowsPage.keyboard.up(windowsKey)]);
    direction += 1;
  }

  await windowsPage.getByRole('button', { name: 'Проверить переподключение' }).click();
  await windowsPage.waitForTimeout(750);
  await windowsPage.getByText('Соединение активно').waitFor({ timeout: 10_000 });
  await windowsPage.locator('canvas.game-canvas').waitFor();
  const reconnectPassed = await windowsPage.getByText('Соединение активно').isVisible();

  const macHud = await macPage.locator('.match-hud').innerText();
  const windowsHud = await windowsPage.locator('.match-hud').innerText();
  const diagnostics = await fetch('http://127.0.0.1:3001/diagnostics').then((response) =>
    response.json(),
  );
  const health = await fetch('http://127.0.0.1:3001/health/live').then((response) =>
    response.json(),
  );
  const macUserAgent = await macPage.evaluate(() => navigator.userAgent);
  const windowsUserAgent = await windowsPage.evaluate(() => navigator.userAgent);

  await macPage.getByRole('button', { name: 'Вернуться в lobby' }).click();
  await Promise.all([
    macPage.getByRole('heading', { name: 'Открытые комнаты' }).waitFor(),
    windowsPage.getByRole('heading', { name: 'Открытые комнаты' }).waitFor(),
  ]);
  await macPage.getByRole('button', { name: 'Найти игру' }).click();
  await macPage.waitForTimeout(250);
  const roomCountAfterLeave = await macPage.locator('.room-card').count();

  const readMetric = (hud, suffix) => {
    const match = new RegExp(`(\\d+(?:\\.\\d+)?) ${suffix}`, 'u').exec(hud);
    return Number(match?.[1] ?? 0);
  };
  const readCorrectionP95 = (hud) => Number(/p95\s+(\d+(?:\.\d+)?)\s+m/u.exec(hud)?.[1] ?? 0);
  const result = {
    startupMs: observationStartedAt - startedAt,
    observationMs: Date.now() - observationStartedAt,
    macHud,
    windowsHud,
    macFps: readMetric(macHud, 'FPS'),
    windowsFps: readMetric(windowsHud, 'FPS'),
    macRttMs: readMetric(macHud, 'ms'),
    windowsRttMs: readMetric(windowsHud, 'ms'),
    macCorrectionP95: readCorrectionP95(macHud),
    windowsCorrectionP95: readCorrectionP95(windowsHud),
    macUserAgent,
    windowsUserAgent,
    beforeMacMove,
    afterMacMove,
    beforeWindowsMove,
    afterWindowsMove,
    reconnectPassed,
    roomCountAfterLeave,
    health,
    diagnostics,
    observedActiveRates: {
      tickRate:
        (diagnostics.scheduler.ticks - diagnosticsAtStart.scheduler.ticks) /
        ((Date.now() - diagnosticsStartedAt) / 1_000),
      snapshotRate:
        (diagnostics.scheduler.snapshots - diagnosticsAtStart.scheduler.snapshots) /
        ((Date.now() - diagnosticsStartedAt) / 1_000),
    },
    rejectedMessagesDuringRun:
      diagnostics.traffic.rejectedMessages - diagnosticsAtStart.traffic.rejectedMessages,
    consoleErrors,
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
