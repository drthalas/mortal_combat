# Local Asset Storage and Backup

## Frozen baseline

MK-006D inherits the accepted MK-006C environment-selected primary/backup policy and its two checksummed Kestrel seed entries. `.local-assets/` and `.local-assets-backup/` remain ignored; the verifier rejects root/home/repository/parent traversal, identical roots, symlink escape, checksum drift, and unsafe replacement.

## MK-006D rule

- The arena and runtime audio are reproducible from tracked text/procedural definitions, so MK-006D requires zero new heavy runtime entries and zero new regular-Git binaries.
- Tracked manifests may declare `tracked-seed` or `generated-local` materialization, logical paths, checksums, provenance, rebuild/runtime requirement, and future object keys. They never record an absolute local root.
- If a local review master, WAV render, capture, Blender scene, or video is created, it belongs only under allowlisted logical `arena/`, `audio/`, or `evidence/` paths in both distinct ignored roots, with exact bytes/SHA-256. It is not a runtime dependency unless separately declared and validated.
- Runtime serving never fetches arbitrary filesystem paths. Any future required local binary must be checksum-staged into an explicitly ignored Vite public staging path; symlinks and absolute paths are forbidden.

## Verification states

The report distinguishes: complete; primary missing/incomplete; backup missing/incomplete; checksum drift; unsafe root/symlink; unexpected heavy content; and reproducible zero-entry package. Output contains logical paths/checksum prefixes only, never roots, credentials, tokens, or credential-store contents.

## Future object compatibility

Logical object keys remain platform-neutral so later cloud migration can map the same manifest without changing gameplay/resource identities. MK-006D does not perform that migration.
