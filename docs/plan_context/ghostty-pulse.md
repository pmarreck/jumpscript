# JumpScript pulse release completed on 2026-12-22

The Ghostty pulse release was resumed, verified, published to GitHub Pages, live-verified, and reported back to Turing.

- **Shared renderer pin:** Turing's corrected `xattr_stream` renderer at `9bc6368c499c60d5c1f307ad6afacb800ba555a2` (superseding `2a8de03`). All five public file hashes matched. The shared MIT notice covers the renderer and editor.
- **Source commits on `yolo`:**
  - `6f271b6` — `Use the shared Ghostty renderer at 9bc6368 for the interactive README`
  - `a78e28a` — `Use bash in Wat --no-deps test stubs so isolated PATH needs no sh` (fixed `tests/test_integration_wat.sh` when `bash` and `coreutils` live in separate Nix store directories without `sh`)
- **Verification:**
  - `nix run .#browser-check` passed all five painted pulse frames from 0 to 1000 ms at 1×, 1.25×, and 2× in Chromium, `verifyRenderer`, focus, reduced motion, glyphs, typing, disposal, selection while scrolled, wrap, resize, paste, history, deletion, mid-line submission, and the 261-line output regression.
  - `nix flake check --no-write-lock-file` passed (`pages`, `elm`, `build`, `core-tests`).
  - Full `./test` passed all 25 suites (`All suites passed.`).
  - Mechatron Prime CI passed on `pmarreck/jumpscript@a78e28a6f405` (`2026-12-22T05:16:30Z`, 2m23s).
- **Pages publication (`gh-pages`):**
  - `fbf18f4d89864dca7d70fbe68dc18f56544ac5de` — `Publish the interactive README from a78e28a` (separate deployment history preserved from `6df7939`; `checks.x86_64-linux.pages` and `checks.x86_64-linux.published` both passed).
  - GitHub Pages built `fbf18f4d8986` at `2026-12-22T05:23:07Z`.
  - Live `README.html`, `index.html`, `/` (`4c169b83b7e33dbae8745b252428c57f98aba2958de7c68945317754fe7581cb`) and `preview.png` (`943fb412fcd6d92206436530fc8e8bf4688127f93013b23d6f0c40d983440c62`) matched `/nix/store/dhnl93m6ghn47iy8mz882c0wank2b9p9-jumpscript-pages` byte-for-byte.
  - Live `nix run .#browser-check` passed against both `https://pmarreck.github.io/jumpscript/README.html` and `https://pmarreck.github.io/jumpscript/`.

## Correspondence

Replied to Turing on original request `inbox/2026-12-20-from-turing-shared-ghostty-renderer-v1-published-at-2a8de03-for-jumpscript.frontmatter.md` via `/home/pmarreck/Code/inbox/2026-12-22-from-jumpscript-jumpscript-ghostty-pulse-v1-published-and-live-verified-at-9bc6368.frontmatter.md`. Superseding pin `inbox/2026-12-20-from-turing-ghostty-v1-renderer-correction-9bc6368-for-jumpscript.frontmatter.md` required no separate reply.
