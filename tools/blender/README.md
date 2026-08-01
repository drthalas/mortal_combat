# Versioned Blender asset tools

This directory contains the reviewed offline automation boundaries for the frozen MK-006A
`prototype-vanguard` and the MK-006B roster fighter `kestrel-vale`.

## Safety contract

- Exact tool: official Blender 4.5.12 LTS arm64, build `84afd5f785f7`.
- Exact DMG SHA-256: `f4afdca92c56a9e231e45226445e6750879a70a0d2322cee80d82ce021a99fb0`.
- Run in factory-startup/background mode; no add-on, MCP, listener, service, account, or network access.
- Scripts resolve and validate the repository root and write only the feature-specific
  source/texture/render/report/public-GLB paths declared by the corresponding specification.
- Review every script change before execution. Do not pass credentials in arguments or environment variables.

## MK-006A frozen prototype build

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

## MK-006B roster-fighter build

```bash
tools/blender/build-roster-fighter.sh \
  --blender /path/to/Blender.app/Contents/MacOS/Blender
```

The MK-006B wrapper applies the same tool/version/root checks, constructs the original Kestrel
Vale source and retained review renders, reopens the `.blend` for independent validation, exports
the self-contained GLB, and runs the strict roster validator. The older MK-006A generator remains
unchanged; `roster_fighter_pipeline.py` imports only its generic reviewed geometry/export helpers.

After physical platform evidence is retained, refresh hashes without rebuilding the accepted GLB:

```bash
tools/blender/build-roster-fighter.sh \
  --blender /path/to/Blender.app/Contents/MacOS/Blender \
  --provenance-only
```

`--provenance-only` is intentionally narrow: it verifies the existing generated inventory and
updates provenance entries for retained evidence and versioned dependencies. It does not open
Blender, regenerate assets, access the network, or change runtime content.

## Files

- `build-test-fighter.sh`: bounded executable wrapper.
- `build_test_fighter.py`: Blender entry point for deterministic construction/export.
- `fighter_pipeline.py`: reviewed geometry, UV/PBR, rig, animation, render, export, manifest, and report implementation.
- `validate_test_fighter.py`: independent Blender-open-scene validation entry point.
- `build-roster-fighter.sh`: bounded MK-006B wrapper and provenance-only entry point.
- `build_roster_fighter.py`: MK-006B allowlisted build/provenance entry point.
- `roster_fighter_pipeline.py`: original model, materials, rig, animation, render, export, manifest,
  report, and provenance implementation for Kestrel Vale.
- `validate_roster_fighter.py`: independent retained-source and export validation.

## Failure behavior

Any version mismatch, unsafe root, Blender validation finding, export/report error, checksum mismatch, GLB contract failure, or binary-cap breach exits non-zero. Existing retained outputs are review artifacts; the wrapper does not delete unrelated files or broaden its output roots.
