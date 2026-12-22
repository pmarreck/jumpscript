# File Registry

| Path | Purpose | Created By |
| --- | --- | --- |
| `INTENT.md` | Canonical purpose, users, outcomes, scope, constraints and open questions. | Claude (2026-10-04) |
| `PLAN.md` | Open work in priority order (planning-work format); replaced PROJECT_PLAN.md and NEXT_STEPS.md. | Claude (2026-10-04) |
| `docs/PLAN_LOG.md` | Retired plan items, append-only, with section paths. | Claude (2026-10-04) |
| `docs/plan_context/` | Background for plan items: project overview and constraints, Zig runner, macOS suites, Nix env delta caching. | Claude (2026-10-04) |
| `test` | Unified entrypoint: builds `bin/jumpscript`, runs every suite, reports all failures. | Codex (2025-10-27) |
| `build` | Builds the Zig runner into `bin/jumpscript` (ReleaseFast; `--debug`, `--test`). | Claude (2026-10-04) |
| `build.zig` | Zig build: the `jumpscript` executable and the core unit tests. | Claude (2026-10-04) |
| `build.zig.zon` | Zig package manifest (Zig 0.16). | Claude (2026-10-04) |
| `flake.nix` | Dev shell (Zig 0.16), `packages.default` (runner plus plugins) and `checks`. | Claude (2026-10-04) |
| `src/core.zig` | Runner core without I/O: argv, meta parsing and validation, cache keys, staleness, runtime expansion, meta-cache key and file format. | Claude (2026-10-04) |
| `src/main.zig` | Runner I/O adapter: plugin lookup, meta cache, secure cache dirs, build, exec. | Claude (2026-10-04) |
| `tests/test_zig_core.sh` | Runs the core unit tests in ReleaseFast and Debug. | Claude (2026-10-04) |
| `tests/test_meta_cache.sh` | When a cached plugin meta answer is reused or recomputed. | Claude (2026-10-04) |
| `tests/test_concurrency.sh` | Concurrent cold runs: one build per cache entry, and cache directories never visible with other than mode 700. | Claude (2026-10-04) |
| `tests/test_core_runner.sh` | Validates core runner plugin discovery error handling. | Codex (2025-10-27) |
| `jumpscript` | Bootstrap CLI handling plugin version resolution. | Codex (2025-10-27) |
| `tests/test_integration_c.sh` | Integration test for the C plugin through the runner. | Codex (2025-10-28) |
| `tests/fixtures/hello_with_header.c` | C fixture exercising quoted include dependencies. | Codex (2025-10-29) |
| `tests/fixtures/hello_header.h` | Header fixture paired with `hello_with_header.c`. | Codex (2025-10-29) |
| `tests/fixtures/hello_with_include.nim` | Nim fixture covering `include` dependency tracking. | Codex (2025-10-29) |
| `tests/fixtures/hello_include_helper.nim` | Helper module consumed by Nim include fixture. | Codex (2025-10-29) |
| `tests/fixtures/hello_with_module.rs` | Rust fixture exercising `mod` dependency rebuilds. | Codex (2025-10-29) |
| `tests/fixtures/hello_helper.rs` | Rust helper module paired with `hello_with_module.rs`. | Codex (2025-10-29) |
| `tests/fixtures/hello_helper.idr` | Idris helper module consumed by import fixture. | Codex (2025-11-04) |
| `tests/fixtures/hello_with_import.idr` | Idris fixture covering import dependency rebuilds. | Codex (2025-11-04) |
| `tests/fixtures/hello_with_import.zig` | Zig fixture verifying module import dependency tracking. | Codex (2025-11-05) |
| `tests/fixtures/hello_helper.zig` | Zig helper module paired with `hello_with_import.zig`. | Codex (2025-11-05) |
| `tests/fixtures/hello_with_import.d` | D fixture exercising module import cache invalidation. | Codex (2025-11-05) |
| `tests/fixtures/hello_helper.d` | D helper module consumed by the D import fixture. | Codex (2025-11-05) |
| `tests/test_integration_moon.sh` | Integration test for the MoonScript plugin. | Codex (2025-10-28) |
| `tests/test_integration_wat.sh` | Integration test for the WAT plugin. | Codex (2025-10-28) |
| `tests/test_integration_cpp.sh` | Integration test for the C++ plugin. | Codex (2025-10-28) |
| `tests/test_integration_crystal.sh` | Integration test for the Crystal plugin. | Codex (2025-10-28) |
| `tests/test_integration_d.sh` | Integration test for the D plugin. | Codex (2025-10-28) |
| `tests/test_integration_nim.sh` | Integration test for the Nim plugin. | Codex (2025-10-28) |
| `tests/test_integration_rust.sh` | Integration test for the Rust plugin. | Codex (2025-10-28) |
| `tests/test_integration_zig.sh` | Integration test for the Zig plugin. | Codex (2025-10-28) |
| `tests/test_integration_idris.sh` | Integration test for the Idris plugin. | Codex (2025-10-28) |
| `tests/test_integration_lean.sh` | Integration test for the Lean 4 plugin. | Codex (2025-10-28) |
| `.envrc` | direnv script exporting repo root onto PATH for jumpscript CLI. | Codex (2025-11-04) |
| `tests/test_shebang_roundtrip.sh` | Ensures fixtures execute through shebang-driven CLI roundtrip. | Codex (2025-11-04) |
| `tests/test_cli_help.sh` | Verifies CLI about/help output lists cache and plugin locations. | Codex (2025-11-04) |
| `tests/test_repo_clean.sh` | Guards against stray build artifacts in the repo root. | Codex (2025-10-29) |
| `tests/test_user_plugin_precedence.sh` | Validates that user-provided plugins override bundled plugins. | Codex (2025-10-29) |
| `plugins/C/default/plugin` | Default C language plugin executable for runner contract. | Codex (2025-10-28) |
| `plugins/C/default/flake.nix` | Toolchain flake for the C plugin devshell. | Codex (2025-10-28) |
| `plugins/C/default/flake.lock` | Locked nixpkgs input for the C plugin devshell. | Codex (2025-10-28) |
| `plugins/Moon/default/plugin` | MoonScript plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Moon/default/flake.nix` | Toolchain flake for MoonScript plugin devshell. | Codex (2025-10-28) |
| `plugins/Moon/default/flake.lock` | Locked nixpkgs input for MoonScript devshell. | Codex (2025-10-28) |
| `plugins/Wat/default/plugin` | WAT plugin executable using nix flake toolchain and wazero runtime. | Codex (2025-10-28) |
| `plugins/Wat/default/flake.nix` | Toolchain flake for WAT plugin devshell. | Codex (2025-10-28) |
| `plugins/Wat/default/flake.lock` | Locked nixpkgs input for WAT devshell. | Codex (2025-10-28) |
| `plugins/C++/default/plugin` | C++ plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/C++/default/flake.nix` | Toolchain flake for C++ plugin devshell. | Codex (2025-10-28) |
| `plugins/C++/default/flake.lock` | Locked nixpkgs input for C++ devshell. | Codex (2025-10-28) |
| `plugins/Crystal/default/plugin` | Crystal plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Crystal/default/flake.nix` | Toolchain flake for Crystal plugin devshell. | Codex (2025-10-28) |
| `plugins/Crystal/default/flake.lock` | Locked nixpkgs input for Crystal devshell. | Codex (2025-10-28) |
| `plugins/D/default/plugin` | D plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/D/default/flake.nix` | Toolchain flake for D plugin devshell. | Codex (2025-10-28) |
| `plugins/D/default/flake.lock` | Locked nixpkgs input for D devshell. | Codex (2025-10-28) |
| `plugins/Nim/default/plugin` | Nim plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Nim/default/flake.nix` | Toolchain flake for Nim plugin devshell. | Codex (2025-10-28) |
| `plugins/Nim/default/flake.lock` | Locked nixpkgs input for Nim devshell. | Codex (2025-10-28) |
| `plugins/Rust/default/plugin` | Rust plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Rust/default/flake.nix` | Toolchain flake for Rust plugin devshell. | Codex (2025-10-28) |
| `plugins/Rust/default/flake.lock` | Locked nixpkgs input for Rust devshell. | Codex (2025-10-28) |
| `plugins/Zig/default/plugin` | Zig plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Zig/default/flake.nix` | Toolchain flake for Zig plugin devshell. | Codex (2025-10-28) |
| `plugins/Zig/default/flake.lock` | Locked nixpkgs input for Zig devshell. | Codex (2025-10-28) |
| `plugins/Idris/default/plugin` | Idris plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Idris/default/flake.nix` | Toolchain flake for Idris plugin devshell. | Codex (2025-10-28) |
| `plugins/Idris/default/flake.lock` | Locked nixpkgs input for Idris devshell. | Codex (2025-10-28) |
| `plugins/Lean/default/plugin` | Lean 4 plugin executable using nix flake toolchain. | Codex (2025-10-28) |
| `plugins/Lean/default/flake.nix` | Toolchain flake for Lean 4 plugin devshell. | Codex (2025-10-28) |
| `plugins/Lean/default/flake.lock` | Locked nixpkgs input for Lean 4 devshell. | Codex (2025-10-28) |
| `tests/test_runner_absolute_path.sh` | Ensures runner works from non-repo directories. | Codex (2025-10-28) |
| `plugins/Roc/default/plugin` | Roc plugin: backend from `--backend` (the Roc-luajit/Roc-wasm variants) or the double extension (`.lua.roc` LuaJIT, `.wasm.roc` wasmtime against `JUMPSCRIPT_ROC_WASI_PLATFORM`, else native); conflicts are errors; compiler from `JUMPSCRIPT_ROC` or PATH. | Claude (2026-10-02) |
| `plugins/Roc/luajit/plugin` | `jumpscript Roc-luajit`: the Roc plugin with the LuaJIT backend declared (extensionless scripts). | Claude (2026-10-04) |
| `plugins/Roc/wasm/plugin` | `jumpscript Roc-wasm`: the Roc plugin with the wasm backend declared (extensionless scripts). | Claude (2026-10-04) |
| `plugins/Roc/default/flake.nix` | Roc plugin runtime flake (LuaJIT for `.lua.roc`). | Claude (2026-10-02) |
| `tests/test_integration_roc.sh` | Roc plugin: backend classification, missing-compiler error, native/LuaJIT runs, cache reuse, flake runtime. | Claude (2026-10-02) |
| `tests/fixtures/hello.roc` | Native Roc fixture. | Claude (2026-10-02) |
| `tests/fixtures/hello.lua.roc` | LuaJIT Roc fixture. | Claude (2026-10-02) |
| `tests/fixtures/hello.wasm.roc` | basic-cli 0.23.0 Roc fixture for wasm32 on the WASI platform. | Claude (2026-10-03) |
| `plugins/_lib/plugin_lib.bash` | Pure-Bash stand-ins (pl_cat, pl_heredoc, pl_matches, pl_body) for host tools plugins used before Nix. | Claude (2026-10-04) |
| `tests/lib/host.bash` | `minimal_host_dir`: a PATH directory with only nix and bash for the integration tests. | Claude (2026-10-04) |
| `tests/test_plugin_lib.sh` | Checks plugin_lib helpers against cat, tail and grep. | Claude (2026-10-04) |
| `tests/test_readme.sh` | Native integration check of the README shebang script. | Codex (2026-12-20) |
| `pages/deps.nix` | Pinned browser compiler, WASI and Ghostty distributions and licenses. | Codex (2026-12-20) |
| `pages/page.html`, `pages/generate.mjs`, `pages/kit.mjs` | Template, Markdown rendering and in-memory toolchain packaging for the generated README.html and index.html. | Codex (2026-12-20) |
| `pages/demo.mjs`, `pages/terminal.mjs` | Worker lifecycle, resource bounds and Ghostty rendering. | Codex (2026-12-20) |
| `pages/main.mjs`, `pages/worker.mjs`, `pages/zig.mjs` | Browser ports, worker entry point and Zig/WASI adapter. | Codex (2026-12-20) |
| `pages/demo.test.mjs`, `pages/assets.test.mjs`, `pages/page.test.mjs`, `pages/browser.mjs`, `pages/layout.mjs` | Unit, toolchain, static HTML and browser checks. | Codex (2026-12-20) |
| `pages/preview.png` | Public link card captured from the working browser demo. | Codex (2026-12-20) |
| `.mechatron-prime/targets`, `.push-test-inputs` | Share the Nix build, core tests, Elm and page checks between CI and the push hook, including changes to README.md. | Codex (2026-12-20) |
| `pages/elm/src/Session.elm`, `pages/elm/tests/SessionTest.elm` | Browser build decisions and their Elm unit tests. | Codex (2026-12-20) |
| `pages/elm/elm.json`, `pages/elm/elm-srcs.nix`, `pages/elm/checks.nix` | Pinned Elm application dependencies and offline checks. | Codex (2026-12-20) |
| `pages/elm/nix/elm-home.nix`, `pages/elm/nix/test-runner-srcs.nix` | Prepare the offline Elm package registry and test runner. | Codex (2026-12-20) |
| `pages/elm/review/elm.json`, `pages/elm/review/elm-srcs.nix`, `pages/elm/review/src/ReviewConfig.elm` | Elm review rules and dependencies. | Codex (2026-12-20) |
| `pages/elm/default.nix`, `pages/elm/src/Main.elm` | Optimized Elm application and its browser controls, run state and worker ports. | Codex (2026-12-20) |
| `pages/ghostty.nix` | Shared terminal renderer, editor, browser checks and MIT license pins. | Codex (2026-12-21) |
| `docs/plan_context/ghostty-pulse.md` | Pulse verification results and paused release handoff. | Codex (2026-12-21) |
| `HANDOFF-*.md` | Local session notes, ignored by Git. | Codex (2026-12-21) |
