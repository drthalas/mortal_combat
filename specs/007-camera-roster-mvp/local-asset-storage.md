# Local Asset Storage, Backup, and Future Sync Policy

## Purpose

MK-006B used `20,055,115 B` of a `20,971,520 B` regular-Git phase cap, leaving only `916,405 B`. MK-006C therefore adds no new heavy Git binary and proves a local primary/backup workflow using the already accepted Kestrel source/export as the seed.

## Logical layout

```text
$MK_LOCAL_ASSET_ROOT/
├── source/kestrel-vale.blend
└── runtime/kestrel-vale.glb

$MK_LOCAL_ASSET_BACKUP_ROOT/
├── source/kestrel-vale.blend
└── runtime/kestrel-vale.glb
```

Tracked manifests contain the relative paths, roles, exact accepted bytes/checksums, tracked seed paths, provenance IDs, and future storage keys. They contain no resolved root.

## Commands

- `asset:roster:local:sync`: copy only declared seed entries into primary and backup when missing or checksum-invalid; never delete unknown files automatically.
- `asset:roster:local:verify`: read-only verification of primary, backup, checksums, unexpected heavy files, and tracked-manifest consistency.
- `asset:roster:validate`: run tracked roster/provenance/profile/module, character-select, and local-workflow contract tests using temporary safe roots.

## Safety rules

- Reject an empty root, repository root, home directory, filesystem root, parent traversal, symlink escape, and identical primary/backup real paths.
- Create only declared subdirectories/files. Do not delete or overwrite an unknown path.
- Use atomic temporary copy + checksum + rename for repair.
- Report logical paths and checksum prefixes only; no absolute root in tracked evidence.
- `.local-assets/`, `.local-assets-backup/`, generated state, intermediate `.blend1`, textures, renders, videos, and caches remain ignored.
- Any future local-only asset requires provenance, checksum, bytes, primary+backup status, and a new runtime/build requirement declaration before use.

## Future object-storage migration

The manifest reserves stable logical object keys. A later authorized Railway Bucket/object-store phase may upload exact accepted bytes and replace the transport resolver while retaining fighter IDs, asset versions, checksums, logical paths, and loader validation. MK-006C creates no cloud account, bucket, credential, URL, deployment config, or runtime network dependency.

## Acceptance evidence

- primary required entries: `2/2` present and checksum-valid;
- backup required entries: `2/2` present and checksum-valid at a distinct root;
- source: `6,706,722 B`, SHA-256 prefix `4436052178a5`;
- runtime: `3,086,704 B`, SHA-256 prefix `a0d9c34b6b30`;
- undeclared heavy entries: `0`;
- tracked new heavy binaries in diff: `0 B`;
- regular-Git/LFS pointers: unchanged/no new pointer;
- provenance/checksum coverage: `100%`;
- private absolute paths in Git/evidence: `0`.

The final verification used persistent, separate Mac Mini primary and backup roots selected only through the two environment variables. Their absolute locations are intentionally absent from tracked files and evidence.
