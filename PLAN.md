# PLAN
Open work for jumpscript, highest priority first. Managed with the planning-work routine: completed items retire to docs/PLAN_LOG.md, background lives in docs/plan_context/ (start with project_overview.md).

Legacy items of unknown age received IDs on 2026-12-20.

## Now
- [ ] Cold Roc builds print the compiler's "0 errors and 0 warnings ... successfully building" chatter to stderr; show it only on failure (impact: 5, exposure: 10, upfront: 2, carrying: 1, id: 01a293caf0357636be4b9cd527336589)
- [ ] Toolchain pins (BDFN walking brief V3, 2026-10-06): repository-level pins are each plugin's own flake.nix and flake.lock, a CLI command updates them, a script may override with a nixpkgs commit hash in a comment; draft the lookup rules for BDFN, then implement (INTENT.md) (impact: 5, exposure: 5, upfront: 7, carrying: 4, context: docs/plan_context/toolchain_pins.md, id: 01a10f5e4a007000801cf214cf8748c4)
- [ ] Offline runs: a warm script runs and rebuilds with networking disabled; add a test that runs it in a network namespace, and fix what needs the network (INTENT.md) (impact: 5, exposure: 5, upfront: 4, carrying: 2, id: 01a293caf06170d89e5f709ef8ae5857)
- [ ] Crystal: return from crystal_1_18 to the default once Crystal fixes its overflow on machines with 128 or more CPUs (impact: 5, exposure: 1, upfront: 2, carrying: 2, context: docs/plan_context/macos.md, id: 01a293caf06d766b83c388ef436ec5ac)
- [ ] Paused by Peter after the Ghostty pulse browser tests passed. When resumed, finish native and Nix checks, publish Pages, verify live and reply to Turing (context: docs/plan_context/ghostty-pulse.md, impact: 5, exposure: 10, upfront: 3, carrying: 2, id: 01a29a11c4227123ac99e22f139241f0)

## Next
- [ ] Dependency tracking for the remaining languages (WAT module graphs, language package managers); C headers, Nim includes, Rust modules, Crystal requires, Idris imports, Lean modules, Zig imports and D modules are tracked (impact: 5, exposure: 5, upfront: 7, carrying: 4, id: 01a293caf07771acb6c03d75575e18e6)
- [ ] Lean, Zig and Idris flakes: confirm minimal toolchains (Lean: lake, lean and a C toolchain; Idris: Node; Zig flags still produce native binaries) (impact: 5, exposure: 5, upfront: 3, carrying: 1, id: 01a293caf083728eb24cbe5949aa40ed)
- [ ] Flakes: common dependencies and documented override patterns; explore plugin-configurable dependency injection (impact: 5, exposure: 5, upfront: 6, carrying: 4, id: 01a293caf08d73a98f00100401b16b5e)
- [ ] tests/test_runner_absolute_path.sh: cover more languages (impact: 5, exposure: 5, upfront: 3, carrying: 2, id: 01a293caf09f766b9e03a1dd078f04f8)
- [ ] CLI flag regression coverage: --no-* flags across representative languages (C, Nim, MoonScript), run from outside the repo root (impact: 5, exposure: 5, upfront: 3, carrying: 2, id: 01a293caf0ad760aad0f54a1606f9885)
- [ ] Host tool availability: warn when --no-* is set but required host binaries are missing; document in README and plugin help (impact: 5, exposure: 5, upfront: 3, carrying: 2, id: 01a293caf0c27a5fafca99dc44226940)
- [ ] Host-runtime metadata: let every plugin record resolved runtime binaries in its cache entry, as Wat does (impact: 5, exposure: 5, upfront: 4, carrying: 3, id: 01a293caf0d4766098875634b537d9fe)
- [ ] Nix environment delta caching for warm rebuilds (impact: 5, exposure: 5, upfront: 6, carrying: 4, context: docs/plan_context/nix_env_delta.md, id: 01a293caf0e4790abf573cb1a13e70dd)
- [ ] Cache management CLI: cache ls and clean, rebuild triggers for toolchain version updates; clean must drop stale entries, whose .gcroot links otherwise keep old closures alive (impact: 5, exposure: 5, upfront: 6, carrying: 4, id: 01a293caf0f07d12a651f7415d87ffab)
- [ ] Silence the cc-wrapper `--target arm64-apple-macos14.0` and missing clang lib dir `ld` warnings in macOS suite output (impact: 1, exposure: 5, upfront: 3, carrying: 2, id: 01a293caf0ff7c4984c94899470e6268)
- [ ] Plugin management CLI: plugins list, structured errors, doctor integration (impact: 5, exposure: 5, upfront: 6, carrying: 4, id: 01a293caf10b7e6a9755e2ae398749e8)
- [ ] Configuration and security hardening: environment overrides, telemetry hooks, permission enforcement, diagnostics polish (impact: 5, exposure: 5, upfront: 6, carrying: 4, id: 01a293caf1167d1181de68bdec3deaee)

## Later
- [ ] Elixir daemon: lifecycle (jumpscript elixir start|stop|status), socket permissions, key-based caching, IO streaming (impact: 5, exposure: 1, upfront: 8, carrying: 6, id: 01a293caf1227335b4ce07090193d1e5)
- Test WASI support for the plugin and shell processes that src/main.zig launches in runMeta and build before replacing the Zig-only browser worker in pages/worker.mjs (impact: 5, exposure: 5, upfront: 10, carrying: 8, id: 01a299cbc2a97833848df8670774ce9f)
