"""Independent Blender-open-scene validator for the retained MK-006A source."""

from __future__ import annotations

import argparse
import json
import sys
from pathlib import Path

SCRIPT_DIRECTORY = Path(__file__).resolve().parent
if str(SCRIPT_DIRECTORY) not in sys.path:
    sys.path.insert(0, str(SCRIPT_DIRECTORY))

from fighter_pipeline import validate_open_asset  # noqa: E402


def arguments_after_separator() -> list[str]:
    return sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []


def main() -> None:
    parser = argparse.ArgumentParser(description="Validate the retained MK-006A Blender source")
    parser.add_argument("--repo-root", required=True)
    options = parser.parse_args(arguments_after_separator())
    print(json.dumps(validate_open_asset(Path(options.repo_root)), indent=2, sort_keys=True))


if __name__ == "__main__":
    main()
