{
  description = "jumpscript: cached edit-run harness for compiled languages";

  inputs.nixpkgs.url = "github:NixOS/nixpkgs/nixos-unstable";

  outputs = { self, nixpkgs }: let
    systems = [ "x86_64-linux" "aarch64-linux" "aarch64-darwin" ];
    forAllSystems = f: nixpkgs.lib.genAttrs systems (system: f (import nixpkgs { inherit system; }));
    # The runner plus the bundled plugins beside it ($out/bin, $out/plugins),
    # which is where the binary looks for them.
    runnerFor = pkgs: pkgs.stdenv.mkDerivation {
      pname = "jumpscript";
      version = "0.2.0";
      src = ./.;
      nativeBuildInputs = [ pkgs.zig_0_16 ];
      dontConfigure = true;
      buildPhase = ''
        runHook preBuild
        export ZIG_GLOBAL_CACHE_DIR=$TMPDIR/zig-global ZIG_LOCAL_CACHE_DIR=$TMPDIR/zig-local
        zig build install -Doptimize=ReleaseFast --prefix $out
        runHook postBuild
      '';
      installPhase = ''
        runHook preInstall
        cp -r plugins $out/plugins
        runHook postInstall
      '';
    };
  in {
    packages = forAllSystems (pkgs: let
      ghostty = pkgs.callPackage ./pages/ghostty.nix {};
    in rec {
      default = runnerFor pkgs;
      ui = import ./pages/elm { inherit pkgs; };
      pageDeps = pkgs.callPackage ./pages/deps.nix {};
      pages = pkgs.runCommand "jumpscript-pages" {
        nativeBuildInputs = [ pkgs.nodejs pkgs.pandoc pkgs.esbuild ];
        PAGE_DEPS = pageDeps;
        ELM_APP = ui;
      } ''
        cp ${./pages}/*.{mjs,html,png} .
        cp ${ghostty.renderer} ghostty.mjs
        cp ${./README.md} README.md
        ln -s "$PAGE_DEPS/wasi" wasi
        node generate.mjs
        node --test *.test.mjs
        mkdir "$out"
        cp README.html preview.png "$out/"
        ln "$out/README.html" "$out/index.html"
      '';
      browser-check = let
        playwright = pkgs.fetchurl {
          url = "https://registry.npmjs.org/playwright-core/-/playwright-core-1.56.1.tgz";
          hash = "sha256-+mSOVEJ5bUFgxo3Pw5FO1SJPFHhSJkmT5jduKfAigjg=";
        };
        checks = pkgs.runCommand "jumpscript-browser-checks" {} ''
          mkdir "$out"
          tar xzf ${playwright} -C "$out"
          cp ${./pages}/{layout,browser}.mjs "$out/"
          cp ${ghostty.renderer} "$out/ghostty.mjs"
          cp ${ghostty.frames} "$out/frames.mjs"
          cp ${ghostty.rendererCheck} "$out/renderer-check.mjs"
        '';
      in pkgs.writeShellScriptBin "browser-check" ''
        set -eu
        export CHROMIUM="''${CHROMIUM:-$(command -v chromium)}"
        cd ${pages}
        for check in layout browser; do
          ${pkgs.nodejs}/bin/node "${checks}/$check.mjs" "$@"
        done
      '';
    });

    checks = forAllSystems (pkgs: {
      elm = import ./pages/elm/checks.nix { inherit pkgs; };
      pages = self.packages.${pkgs.stdenv.hostPlatform.system}.pages;
      published = pkgs.runCommand "jumpscript-published" {} ''
        expected=${self.packages.${pkgs.stdenv.hostPlatform.system}.pages}
        for asset in README.html index.html preview.png; do
          cmp "${./docs}/$asset" "$expected/$asset"
        done
        touch "$out"
      '';
      build = runnerFor pkgs;
      core-tests = pkgs.stdenv.mkDerivation {
        pname = "jumpscript-core-tests";
        version = "0.2.0";
        src = ./.;
        nativeBuildInputs = [ pkgs.zig_0_16 ];
        dontConfigure = true;
        buildPhase = ''
          export ZIG_GLOBAL_CACHE_DIR=$TMPDIR/zig-global ZIG_LOCAL_CACHE_DIR=$TMPDIR/zig-local
          zig build test -Doptimize=ReleaseFast
          zig build test -Doptimize=Debug
        '';
        installPhase = "mkdir -p $out && echo passed > $out/result";
      };
    });

    devShells = forAllSystems (pkgs: {
      default = pkgs.mkShell { packages = [ pkgs.zig_0_16 ]; };
    });
  };
}
