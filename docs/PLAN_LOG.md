# PLAN log

Completed PLAN.md items retired by plan-retire, oldest retirement first.

## Retired 2026-10-04

- [x] [Earlier completions] Wat host runtime shortcut: cached wat2wasm/wazero paths skip Nix when warm (done 2025-11-04)
- [x] [Earlier completions] Shebang opt-out flags --no-build-deps, --no-runtime-deps, --no-deps (done 2025-11-04)
- [x] [Earlier completions] Shebang roundtrip coverage in tests/test_shebang_roundtrip.sh (done 2025-11-04)
- [x] [Earlier completions] User plugin search path ${JUMPSCRIPT_USER_PLUGINS} ahead of bundled plugins (done 2025-10-29)
- [x] [Earlier completions] Lean 4 native build through a Lake scaffold (done 2025-10-29)
- [x] [Earlier completions] Direct compile pipeline: C, C++, Crystal, D, Nim, Rust, Zig, Idris, Moon and Wat plugins stream originals without persistent staging (done 2025-11-05)
- [x] [Earlier completions] D module dependency tracking (done 2025-11-05)
- [x] [Earlier completions] Zig import dependency tracking (done 2025-11-05)

## Retired 2026-10-06

- [x] [Earlier completions] Lean module cache invalidation via reported .lean dependencies (done 2025-11-05)
- [x] [Now] Roc .wasm.roc scripts build for wasm32 and run under wasmtime (done 2026-10-03 13:55 EDT, 3b796f1)
- [x] [Now] Roc-luajit and Roc-wasm shebang tokens for extensionless Roc scripts (done 2026-10-04 13:30 EDT, 44bfce9)
- [x] [Now] Zig runner replaces the Bash runner, with a plugin meta cache: warm run 180 ms to 1.1 ms (done 2026-10-04 15:45 EDT, 4bb74a5 + 4260ba8) (context: docs/plan_context/zig_runner.md)

## Retired 2026-12-20

- [x] [Now] End-to-end proof: dotfiles mandelbash ported to Roc as mandelroc (original unchanged; its name already says Bash); byte-identical output, warm run 7 ms vs 325 ms (done 2026-10-06 23:20 EDT)
- [x] [Now] mandelroc and its test committed and pushed to dotfiles (dd2c3f2); its suite runs inside `nix develop`, and terminal_config_test was fixed to assert real shell state (972644e) (done 2026-10-06 23:40 EDT)
- [x] [Now] Cached artifacts survive Nix garbage collection: after each build the runner scans the artifact for store paths and roots them in its cache entry (`nix build --offline --out-link .gcroot`); tests/test_gc_roots.sh checks registered roots, passes on Linux x86_64 and macOS aarch64 (done 2026-10-06 14:30 EDT)
- [x] [Now] Build cache entries carry a toolchain digest (plugin files such as flake.nix/flake.lock, plus the build command), so a new pin rebuilds instead of running a binary whose glibc was garbage-collected; test_shebang_roundtrip uses a private cache (done 2026-10-06 11:20 EDT)
- [x] [Now] Plugin pins nixos-24.05 to nixos-26.05 (Zig 0.16, Lean 4.29, GCC 15, Rust 1.95); Zig fixtures ported to 0.16; Crystal held at 1.18; every suite but Roc passes on macOS aarch64 (done 2026-10-04 17:25 EDT) (context: docs/plan_context/macos.md)
- [x] [Now] Roc plugin procures its compiler and the WASI basic-cli platform from the roc_luajit flake; JUMPSCRIPT_ROC and JUMPSCRIPT_ROC_WASI_PLATFORM are optional overrides; every suite passes on Linux and macOS aarch64 with only nix and bash on PATH (done 2026-10-04 23:35 EDT) (context: docs/plan_context/macos.md)
- [x] [Now] Plugins need only nix and bash before their flakes take over: pure-Bash helpers in plugins/_lib, tests run plugins with a PATH of just nix and bash, Moon gets Lua from its flake (done 2026-10-04 17:01 EDT)
- [x] [Now] Run the runner's own suites on macOS aarch64; portable mtimes in test_meta_cache (done 2026-10-04 16:13 EDT, b8941ad)
- [x] [Now] Remove runner races: one build per cache entry, cache dirs created at mode 700, atomic meta.env and meta-cache writes (done 2026-10-04 16:07 EDT, 7a1f437) (context: docs/plan_context/zig_runner.md)
- [x] [Now] --about prints version, purpose, OS and architecture (done 2026-10-04 16:02 EDT, 36a02ec)
- [x] [Now] Retire stale Git guidance and review configuration and log formats for compatibility (impact: 1, exposure: 5, upfront: 1, carrying: 1, id: 01a293df94c373ef911843913906b701, done: 2026-12-20T09:33:53.347682883-05:00)
- [x] [Now] Build and verify the [interactive Zig README](https://pmarreck.github.io/jumpscript/README.html) on GitHub Pages and update the repository description (impact: 5, exposure: 10, upfront: 6, carrying: 3, id: 01a293caf25f74a5b4cca97cc67b5506, commit: 99dcf79, done: 2026-12-20T10:02:16.225104937-05:00)
- [x] [Now] Keep the Ghostty prompt caret hidden and blink the block only while the terminal has active keyboard focus (impact: 5, exposure: 10, upfront: 2, carrying: 1, id: 01a294842f06799da99a086eaa56859f, done: 2026-12-20T12:52:07.094305081-05:00)
- [x] [Now] Verify and publish the focused Ghostty cursor on both Pages URLs (impact: 5, exposure: 10, upfront: 2, carrying: 1, id: 01a2949fc36a7326a4df3546c254db9b, done: 2026-12-20T14:30:23.872941569-05:00)
- [x] [Now] Preserve terminal drag selection and scroll position when focus enters the prompt, then publish and verify the README (impact: 5, exposure: 10, upfront: 2, carrying: 1, id: 01a294cf69e1739ca8c6f9b53a7dd9fe, done: 2026-12-20T14:47:10.002751861-05:00)

## Retired 2026-12-21

- [x] [Now] Integrate the shared Ghostty renderer at 9bc6368 and verify the five pulse frames in the interactive README at three display scales (impact: 5, exposure: 10, upfront: 7, carrying: 2, id: 01a294da9c52765bb7545578b3fbe8e7, done: 2026-12-21T13:58:37.904699723-05:00)

## Retired 2026-12-22

- [x] [Now] Finish Ghostty pulse verification, publish Pages (fbf18f4), verify live URLs and reply to Turing (context: docs/plan_context/ghostty-pulse.md, impact: 5, exposure: 10, upfront: 3, carrying: 2, id: 01a29a11c4227123ac99e22f139241f0, commit: a78e28a, done: 2026-12-22T00:27:47.789902774-05:00)
- [x] [Now] Cold Roc builds print the compiler's "0 errors and 0 warnings ... successfully building" chatter to stderr; show it only on failure (impact: 5, exposure: 10, upfront: 2, carrying: 1, id: 01a293caf0357636be4b9cd527336589, commit: 74149e5, done: 2026-12-22T12:16:43.493066663-05:00)
