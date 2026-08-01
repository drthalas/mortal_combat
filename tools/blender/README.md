# MK-006A Blender tools

This directory is the complete reviewed automation boundary for `prototype-vanguard`.

## Safety contract

- Exact tool: official Blender 4.5.12 LTS arm64, build `84afd5f785f7`.
- Exact DMG SHA-256: `f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0`.
- Run in factory-startup/background mode; no add-on, MCP, listener, service, account, or network access.
- Scripts resolve and validate the repository root and write only the prototype source/texture/render/report/public-GLB paths declared in `specs/005-test-fighter-pipeline/asset-pipeline.md`.
- Review every script change before execution. Do not pass credentials in arguments or environment variables.

## Build

```bash
tools/blender/build-test-fighter.sh \
  --blender /path/to/Blender.app/Contents/MacOS/Blender
```

The wrapper:

1. verifies the Blender version/build line;
2. runs `build_test_fighter.py` from factory settings;
3. opens the retained `.blend` and runs `validate_test_fighter.py` independently;
4. runs the Node manifest/GLB/checksum validator.

It never downloads Blender, installs a package, writes outside the repository asset roots, or stages files.

## Files

- `build-test-fighter.sh`: bounded executable wrapper.
- `build_test_fighter.py`: Blender entry point for deterministic construction/export.
- `fighter_pipeline.py`: reviewed geometry, UV/PBR, rig, animation, render, export, manifest, and report implementation.
- `validate_test_fighter.py`: independent Blender-open-scene validation entry point.

## Failure behavior

Any version mismatch, unsafe root, Blender validation finding, export/report error, checksum mismatch, GLB contract failure, or binary-cap breach exits non-zero. Existing retained outputs are review artifacts; the wrapper does not delete unrelated files or broaden its output roots.
