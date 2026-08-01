"""Blender background entry point for the MK-006B roster fighter build."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

SCRIPT_DIRECTORY = Path(__file__).resolve().parent
if str(SCRIPT_DIRECTORY) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIRECTORY))

from roster_fighter_pipeline import build_asset, refresh_provenance  # noqa: E402


def arguments_after_separator() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the original MK-006B Kestrel Vale fighter")
    parser.add_argument("--repo-root", required=True)
    parser.add_argument("--provenance-only", action="store_true")
    options = parser.parse_args(arguments_after_separator())
    if options.provenance_only:
        provenance = refresh_provenance(Path(options.repo_root))
        print(
            json.dumps(
                {
                    "result": "pass",
                    "assetId": provenance["assetId"],
                    "provenanceEntries": len(provenance["entries"]),
                },
                indent=2,
                sort_keys=True,
            )
        )
        return
    result = build_asset(Path(options.repo_root))
    manifest = result["manifest"]
    print(
        json.dumps(
            {
                "result": result["report"]["result"],
                "assetId": manifest["assetId"],
                "assetVersion": manifest["assetVersion"],
                "triangles": manifest["geometry"]["triangles"],
                "vertices": manifest["geometry"]["vertices"],
                "deformBones": manifest["skeleton"]["deformBones"],
                "animations": len(manifest["clips"]),
                "glbBytes": manifest["glb"]["bytes"],
            },
            indent=2,
            sort_keys=True,
        )
    )


if __name__ == "__main__":
    main()
