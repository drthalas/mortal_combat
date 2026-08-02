import { createHash } from 'node:crypto';
import { copyFile, lstat, mkdir, readFile, readdir, realpath, rename } from 'node:fs/promises';
import { homedir } from 'node:os';
import { dirname, isAbsolute, relative, resolve, sep } from 'node:path';
import { fileURLToPath, pathToFileURL } from 'node:url';

const repositoryRoot = resolve(dirname(fileURLToPath(import.meta.url)), '../..');
const manifestPath = resolve(repositoryRoot, 'assets/roster/mk006c-local-assets.json');

async function sha256(path) {
  return createHash('sha256')
    .update(await readFile(path))
    .digest('hex');
}

function inside(parent, child) {
  const candidate = relative(parent, child);
  return (
    candidate !== '' &&
    candidate !== '..' &&
    !candidate.startsWith(`..${sep}`) &&
    !isAbsolute(candidate)
  );
}

async function existingRealPath(path) {
  try {
    return await realpath(path);
  } catch {
    return resolve(path);
  }
}

async function assertSafeRoot(path, label) {
  const resolved = resolve(path);
  const repositoryReal = await existingRealPath(repositoryRoot);
  const homeReal = await existingRealPath(homedir());
  const rootReal = await existingRealPath(resolved);
  if (
    resolved.length === 0 ||
    resolved === sep ||
    rootReal === homeReal ||
    rootReal === repositoryReal ||
    inside(rootReal, repositoryReal)
  ) {
    throw new Error(`${label} is not a bounded asset workspace`);
  }
  try {
    if ((await lstat(resolved)).isSymbolicLink()) throw new Error(`${label} cannot be a symlink`);
  } catch (error) {
    if (error?.code !== 'ENOENT') throw error;
  }
  return resolved;
}

function validateLogicalPath(path, label) {
  if (
    typeof path !== 'string' ||
    path.length === 0 ||
    isAbsolute(path) ||
    path.includes('\\') ||
    path.split('/').includes('..')
  ) {
    throw new Error(`${label} is not a safe logical path`);
  }
}

async function loadManifest() {
  const manifest = JSON.parse(await readFile(manifestPath, 'utf8'));
  if (
    manifest.schemaVersion !== 1 ||
    manifest.policyVersion !== 'mk006c-local-v1' ||
    manifest.rootVariable !== 'MK_LOCAL_ASSET_ROOT' ||
    manifest.backupRootVariable !== 'MK_LOCAL_ASSET_BACKUP_ROOT' ||
    !Array.isArray(manifest.entries) ||
    manifest.entries.length !== 2
  ) {
    throw new Error('Local roster asset manifest contract mismatch');
  }
  const logicalPaths = new Set();
  for (const [index, entry] of manifest.entries.entries()) {
    validateLogicalPath(entry.logicalPath, `entries.${index}.logicalPath`);
    validateLogicalPath(entry.seedPath, `entries.${index}.seedPath`);
    if (logicalPaths.has(entry.logicalPath)) throw new Error('Duplicate logical asset path');
    logicalPaths.add(entry.logicalPath);
    if (
      !Number.isInteger(entry.bytes) ||
      entry.bytes <= 0 ||
      !/^[a-f0-9]{64}$/u.test(entry.sha256)
    ) {
      throw new Error(`Invalid checksum fact for ${entry.logicalPath}`);
    }
    if (!entry.futureObjectKey.startsWith(`${manifest.futureObjectPrefix}/`)) {
      throw new Error(`Invalid future object key for ${entry.logicalPath}`);
    }
    const seed = resolve(repositoryRoot, entry.seedPath);
    if (!inside(repositoryRoot, seed))
      throw new Error(`Seed escapes repository: ${entry.logicalPath}`);
    const stats = await lstat(seed);
    if (!stats.isFile() || stats.size !== entry.bytes || (await sha256(seed)) !== entry.sha256) {
      throw new Error(`Tracked seed mismatch: ${entry.logicalPath}`);
    }
  }
  return manifest;
}

async function inspectEntry(root, entry) {
  const target = resolve(root, entry.logicalPath);
  if (!inside(root, target)) throw new Error(`Target escapes root: ${entry.logicalPath}`);
  try {
    const stats = await lstat(target);
    if (stats.isSymbolicLink()) return { status: 'symlink-rejected', bytes: stats.size };
    if (!stats.isFile()) return { status: 'not-file', bytes: stats.size };
    const rootReal = await realpath(root);
    const targetReal = await realpath(target);
    if (!inside(rootReal, targetReal)) return { status: 'symlink-rejected', bytes: stats.size };
    const checksum = await sha256(target);
    return {
      status:
        stats.size === entry.bytes && checksum === entry.sha256 ? 'valid' : 'checksum-mismatch',
      bytes: stats.size,
    };
  } catch (error) {
    if (error?.code === 'ENOENT') return { status: 'missing', bytes: 0 };
    throw error;
  }
}

async function assertSafeTargetParents(root, target) {
  const logicalParent = relative(root, dirname(target));
  let current = root;
  for (const segment of logicalParent.split(sep).filter(Boolean)) {
    current = resolve(current, segment);
    try {
      if ((await lstat(current)).isSymbolicLink()) {
        throw new Error('Unsafe declared target parent');
      }
    } catch (error) {
      if (error?.code !== 'ENOENT') throw error;
      return;
    }
  }
}

async function collectUnexpectedHeavy(root, declared, threshold) {
  const findings = [];
  async function walk(directory) {
    let entries;
    try {
      entries = await readdir(directory, { withFileTypes: true });
    } catch (error) {
      if (error?.code === 'ENOENT') return;
      throw error;
    }
    for (const entry of entries) {
      const absolute = resolve(directory, entry.name);
      const logical = relative(root, absolute).split(sep).join('/');
      if (entry.isSymbolicLink()) {
        findings.push(`${logical}:symlink`);
      } else if (entry.isDirectory()) {
        await walk(absolute);
      } else if (entry.isFile() && !declared.has(logical)) {
        const stats = await lstat(absolute);
        if (stats.size >= threshold) findings.push(`${logical}:${stats.size}`);
      }
    }
  }
  await walk(root);
  return findings;
}

async function syncEntry(root, entry) {
  const current = await inspectEntry(root, entry);
  if (current.status === 'valid') return 'already-valid';
  if (current.status === 'symlink-rejected' || current.status === 'not-file') {
    throw new Error(`Unsafe declared target: ${entry.logicalPath}`);
  }
  const target = resolve(root, entry.logicalPath);
  await assertSafeTargetParents(root, target);
  await mkdir(dirname(target), { recursive: true });
  await assertSafeTargetParents(root, target);
  if (current.status === 'checksum-mismatch') {
    await rename(target, `${target}.invalid-${Date.now()}`);
  }
  const temporary = `${target}.tmp-${process.pid}-${Date.now()}`;
  await copyFile(resolve(repositoryRoot, entry.seedPath), temporary);
  const copied = await inspectEntry(dirname(temporary), {
    ...entry,
    logicalPath: relative(dirname(temporary), temporary).split(sep).join('/'),
  });
  if (copied.status !== 'valid')
    throw new Error(`Atomic copy verification failed: ${entry.logicalPath}`);
  await rename(temporary, target);
  return current.status === 'missing' ? 'copied' : 'repaired-preserving-invalid';
}

export async function runLocalRosterAssetCheck({ mode = 'verify', primaryRoot, backupRoot } = {}) {
  const manifest = await loadManifest();
  const primary = await assertSafeRoot(
    primaryRoot ??
      process.env.MK_LOCAL_ASSET_ROOT ??
      resolve(repositoryRoot, '.local-assets/mk006c'),
    'primary root',
  );
  const backup = await assertSafeRoot(
    backupRoot ??
      process.env.MK_LOCAL_ASSET_BACKUP_ROOT ??
      resolve(repositoryRoot, '.local-assets-backup/mk006c'),
    'backup root',
  );
  const primaryReal = await existingRealPath(primary);
  const backupReal = await existingRealPath(backup);
  if (primaryReal === backupReal) throw new Error('Primary and backup roots must be distinct');
  if (mode === 'sync') {
    await mkdir(primary, { recursive: true });
    await mkdir(backup, { recursive: true });
    for (const entry of manifest.entries) {
      await syncEntry(primary, entry);
      await syncEntry(backup, entry);
    }
  }
  const entries = [];
  for (const entry of manifest.entries) {
    const primaryResult = await inspectEntry(primary, entry);
    const backupResult = await inspectEntry(backup, entry);
    entries.push({
      logicalPath: entry.logicalPath,
      checksumPrefix: entry.sha256.slice(0, 12),
      primary: primaryResult.status,
      backup: backupResult.status,
    });
  }
  const declared = new Set(manifest.entries.map((entry) => entry.logicalPath));
  const unexpectedHeavy = [
    ...(await collectUnexpectedHeavy(primary, declared, manifest.unexpectedHeavyThresholdBytes)),
    ...(await collectUnexpectedHeavy(backup, declared, manifest.unexpectedHeavyThresholdBytes)),
  ];
  const valid =
    entries.every((entry) => entry.primary === 'valid' && entry.backup === 'valid') &&
    unexpectedHeavy.length === 0;
  return {
    valid,
    mode,
    policyVersion: manifest.policyVersion,
    rosterVersion: manifest.rosterVersion,
    entryCount: entries.length,
    entries,
    unexpectedHeavy,
  };
}

if (
  process.argv[1] !== undefined &&
  import.meta.url === pathToFileURL(resolve(process.argv[1])).href
) {
  const mode = process.argv.includes('--sync') ? 'sync' : 'verify';
  try {
    const result = await runLocalRosterAssetCheck({ mode });
    console.log(JSON.stringify(result, null, 2));
    if (!result.valid) process.exitCode = 1;
  } catch (error) {
    console.error(error instanceof Error ? error.message : 'Local roster asset check failed');
    process.exitCode = 1;
  }
}
