#!/bin/sh

set -eu

usage() {
  printf '%s\n' 'Usage: tools/blender/build-test-fighter.sh --blender /path/to/Blender'
}

if [ "$#" -ne 2 ] || [ "$1" != "--blender" ]; then
  usage >&2
  exit 2
fi

blender_binary=$2
if [ ! -x "$blender_binary" ]; then
  printf 'Blender executable is unavailable: %s\n' "$blender_binary" >&2
  exit 2
fi

script_directory=$(CDPATH='' cd -- "$(dirname -- "$0")" && pwd)
repository_root=$(CDPATH='' cd -- "$script_directory/../.." && pwd)
source_blend="$repository_root/assets/fighters/prototype-vanguard/source/prototype-vanguard.blend"

version_output=$($blender_binary --background --version)
case "$version_output" in
  *'Blender 4.5.12 LTS'*'84afd5f785f7'*) ;;
  *)
    printf '%s\n' 'Blender version/build mismatch; expected 4.5.12 LTS / 84afd5f785f7.' >&2
    exit 2
    ;;
esac

"$blender_binary" \
  --background \
  --factory-startup \
  --python "$script_directory/build_test_fighter.py" \
  -- \
  --repo-root "$repository_root"

if [ ! -f "$source_blend" ]; then
  printf '%s\n' 'Blender build did not produce the allowlisted source file.' >&2
  exit 1
fi

"$blender_binary" \
  --background \
  "$source_blend" \
  --python "$script_directory/validate_test_fighter.py" \
  -- \
  --repo-root "$repository_root"

node "$repository_root/tools/assets/validate-fighter-assets.mjs"
