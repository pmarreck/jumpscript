#!/usr/bin/env bash
# Integration check for the first copyable example.
set -euo pipefail
cd "$(dirname "$0")/.."
source_text="$(awk '/^```zig$/ { reading=1; next } reading && /^```$/ {exit} reading' README.md)"
[[ -n "$source_text" ]] || { echo 'README needs a runnable Zig example' >&2; exit 1; }
work="$(mktemp -d /tmp/jumpscript-readme.XXXXXXXX)"
trap 'rm -rf "$work"' EXIT
printf '%s\n' "$source_text" > "$work/tiles"
chmod +x "$work/tiles"
result="$(PATH="$PWD/bin:$PATH" JUMPSCRIPT_CACHE="$work/cache" "$work/tiles" 2>&1)"
[[ "$result" == *"24 tiles"* ]] || { printf 'Expected 24 tiles, got %s\n' "$result" >&2; exit 1; }

system=$(nix eval --impure --raw --expr builtins.currentSystem)
nix build .#pages ".#checks.$system.elm" --no-link -L
