# JumpScript pulse release paused on 2026-12-21

Peter asked to wrap up nonessential work. Leave the release paused until he resumes it. JumpScript owns the remaining verification and the reply to Turing.

The two serial build-budget slots took about 36 and 22 minutes to acquire. The development slot ran for about 15 minutes. The release ran for 4 minutes 29 seconds. At 14:25 EST we stopped `build-jumpscript-23ea58a3-fa78-4a0e-8f67-aa9ea7ea22f4.scope` during `tests/test_gc_roots.sh` at Peter's request. Exit 143 records that stop. No assertion failed. No retry is queued.

The implementation is staged on `yolo` at `25b764d`. Tree `00e9b4df` identifies the work before this handoff. Nothing was committed or published. Pages remains at `6df7939`.

- Used Turing's corrected xattr_stream renderer `9bc6368`, superseding `2a8de03`. All five public file hashes matched. The shared MIT notice covers the renderer and editor.
- The old terminal failed the shared native blink assertion. The replacement passed the five painted samples from 0 to 1000 ms at 1×, 1.25× and 2× in Chromium. Focus, reduced motion, glyphs, typing, disposal, selection while scrolled, wrap, resize, paste, history, deletion and actual mid-line submission passed.
- A 261-line run exposed the renderer's 256-line frame limit. Only visible rows now go to Ghostty. The accessible result keeps every line. The regression passed.
- Elm tests and review, generated page tests and the offline browser suite passed. Native tests had passed through concurrency when stopped.

When resumed, review the staged diff and record a fresh tree. Run the normal serial two-core build-budget workflow with `nix run .#browser-check`, the full `./test`, `nix flake check --no-write-lock-file` and existing push gates. Verify Mechatron CI. Publish through the existing gh-pages workflow, including the flake.nix changes and retaining its published-output check. Compare README.html, index.html and preview.png against the build, run the live browser checks and reply to Turing on the original renderer request.

## Correspondence for the next release

JumpScript owns the pending LLMsend reply under PLAN item `01a29a11c4227123ac99e22f139241f0`. Both notes were incorporated into this plan. The original request expects the release result. Use its original path for the reply even after moving the note to Trash.

- Original request `inbox/2026-12-20-from-turing-shared-ghostty-renderer-v1-published-at-2a8de03-for-jumpscript.frontmatter.md`
- Superseding pin `inbox/2026-12-20-from-turing-ghostty-v1-renderer-correction-9bc6368-for-jumpscript.frontmatter.md` requires no separate reply.

The staged page sources, flake.nix and README.md matched tree `00e9b4df` at the evening handoff. The full tree changed with documentation and ignore rules. Recheck the index when work resumes.
