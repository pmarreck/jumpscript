# JumpScript

Run Zig, Rust, C and nine other languages as executable scripts. JumpScript uses Nix to get the toolchain, builds on the first run and reuses the binary until the script or a tracked input changes. Save this Zig script as `tiles` to count the tiles in a 6 × 4 floor.

```zig
#!/usr/bin/env -S jumpscript Zig
const std = @import("std");

pub fn main() void {
    const width = 6;
    const height = 4;
    std.debug.print("{d} tiles\n", .{width * height});
}
```

```console
$ chmod +x tiles
$ ./tiles
24 tiles
$ ./tiles
24 tiles
```

[Edit and run this Zig script in your browser](https://pmarreck.github.io/jumpscript/README.html) · The self-contained page is about 12 MiB.

Change `width` to `8` and run `./tiles` again. JumpScript rebuilds it and prints `32 tiles`.

## Installation

Install [Nix](https://nixos.org/download/) with flakes enabled and add JumpScript to your profile.

```sh
nix profile install github:pmarreck/jumpscript
```

Or build from a checkout and put the runner on your PATH for this shell.

```sh
git clone https://github.com/pmarreck/jumpscript.git
cd jumpscript
./build
export PATH="$PWD/bin:$PATH"
```

The first build can download a toolchain. Only run scripts and plugins you trust. Native programs run with your permissions.

## Running scripts

Use `#!/usr/bin/env -S jumpscript <Language>` as the first line, or invoke the runner directly on the same script.

```sh
jumpscript run Zig tiles
jumpscript --help
jumpscript --about
```

Pass arguments after the script path. Before the language, use `--no-build-deps` or `--no-runtime-deps` to request host tools from plugins that support them. `--no-deps` requests both. The Zig plugin always uses its Nix build shell.

## Cache and plugins

A warm run (cached artifact, unchanged inputs) does not start the plugin at all: the runner caches each plugin's `meta` answer under `<cache root>/.meta`, keyed by the plugin directory's files, the script's path, mtime and size, the `--no-*` flags, `PATH` and every `JUMPSCRIPT_*` variable. A cached answer is also dropped when a dependency it declared changed or an absolute runtime path it names disappeared. A plugin whose answer depends on anything else should name that file in `deps`. Concurrent runs of the same script are safe: one builds while the others wait on the cache entry's lock, and cache directories are created at mode 700 in one step.

Environment variables:

- `JUMPSCRIPT_CACHE` – override the cache root (defaults to `${XDG_CACHE_HOME:-$HOME/.cache}/jumpscript-artifacts`).
- `JUMPSCRIPT_PLUGINS_DIR` – point JumpScript at alternate bundled plugins.
- `JUMPSCRIPT_USER_PLUGINS` – add a user plugin search root (defaults to `${XDG_DATA_HOME:-$HOME/.local/share}/jumpscript/plugins`).

## Supported Languages

`jumpscript` currently ships plugins for:

- C
- C++
- D
- Crystal
- Rust
- Idris 2
- Lean 4
- Zig
- Nim
- Wat (WebAssembly Text)
- MoonScript
- Roc (`jumpscript Roc` native, `jumpscript Roc-luajit` on LuaJIT, `jumpscript Roc-wasm` on wasmtime, so extensionless scripts name their backend in the shebang; under plain `Roc` a `name.lua.roc` or `name.wasm.roc` double extension also selects the backend, and a named backend that contradicts it is an error; the compiler (Roc with the LuaJIT backend) and the WASI copy of basic-cli come from the [roc_luajit](https://github.com/pmarreck/roc_luajit) flake, built on first use; `JUMPSCRIPT_ROC` and `JUMPSCRIPT_ROC_WASI_PLATFORM` override them; wasm scripts are basic-cli 0.23.0 apps)

## Direnv Support

The repository includes a `.envrc` that prepends the project bin directory to `PATH` so the local `jumpscript` executable is discovered automatically. If you use direnv, run `direnv allow` once per clone; otherwise the file has no effect.

## Examples

The `examples/` directory contains ready-to-run scripts that showcase JumpScript in different languages. For instance, `examples/weatherlean` is a Lean 4 version of a simple weather CLI. After setting `OPENWEATHERMAP_APPID`, make it executable and run it directly:

```bash
chmod +x examples/weatherlean
OPENWEATHERMAP_APPID=your-token examples/weatherlean
```

## Adding New Languages

Each language is packaged as a plugin under `plugins/<Language>/<version>/plugin`. Plugins emit metadata describing their build command, dependencies, and runtime requirements. See existing plugins for concrete examples.

## Rebuild the interactive guide

Run `nix build .#pages` and open `result/README.html` offline. The build packages the optimized Elm editor, Zig 0.16.0, its standard library and Ghostty with the example above. Open a local Zig file of up to 8192 bytes or edit the example. Enter one argument per line and supply standard input if your program reads it.

At the terminal prompt, type `run` or `reset` and press Enter. Use Left and Right to edit, Home and End to jump, and Up and Down to recall commands or return to your draft. The prompt accepts 64 printable ASCII characters and remembers ten commands in this tab. Pasting never submits a command. The block marks the insertion point. It fades out over 500 ms and back in over 500 ms. It stays solid when the terminal loses focus or you prefer reduced motion.

The browser compiles Zig to WebAssembly and models the cache for one file in memory. Each run gets a new worker with a 20-second limit. Changing only the arguments or input reuses the compiled program. Use the native runner for plugins, tracked dependencies and host files.

Run `./test` for the native and page tests. With Chromium on PATH, run `nix run .#browser-check` to exercise the interactive page. Set `CHROMIUM` to select a different executable.

## License

MIT

[![Mechatron Prime CI](https://img.shields.io/endpoint?url=https%3A%2F%2Fthelio-nixos.tail66c90.ts.net%2Fbadges%2Fjumpscript.json&style=for-the-badge)](https://thelio-nixos.tail66c90.ts.net/mechatron-prime/)
