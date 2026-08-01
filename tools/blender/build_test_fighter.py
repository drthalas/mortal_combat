"""Blender background entry point for the MK-006A prototype build."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

SCRIPT_DIRECTORY = Path(__file__).resolve().parent
if str(SCRIPT_DIRECTORY) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIRECTORY))

from fighter_pipeline import build_asset  # noqa: E402


def arguments_after_separator() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def main() -> None:
    parser = argparse.ArgumentParser(description="Build the original MK-006A fighter asset")
    parser.add_argument("--repo-root", required=True)
    options = parser.parse_args(arguments_after_separator())
    result = build_asset(Path(options.repo_root))
    summary = {
        "result": result["report"]["result"],
        "assetId": result["manifest"]["assetId"],
        "assetVersion": result["manifest"]["assetVersion"],
        "triangles": result["manifest"]["geometry"]["triangles"],
        "vertices": result["manifest"]["geometry"]["vertices"],
        "animations": len(result["manifest"]["clips"]),
        "glbBytes": result["manifest"]["glb"]["bytes"],
    }
    print(json.dumps(summary, indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
