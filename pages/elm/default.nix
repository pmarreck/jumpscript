# Optimized Elm bundle for embedding in the standalone guide.
{ pkgs ? import <nixpkgs> { } }:
let
  elm = pkgs.elmPackages.elm;
  editor = pkgs.callPackage ./nix/line-editor.nix {};
in
pkgs.stdenvNoCC.mkDerivation {
  pname = "jumpscript-ui";
  version = "0.1.0";
  src = pkgs.lib.fileset.toSource {
    root = ./.;
    fileset = pkgs.lib.fileset.unions [ ./elm.json ./src ];
  };
  postPatch = "cp ${editor.source} src/LineEditor.elm";
  nativeBuildInputs = [ elm pkgs.uglify-js ];
  buildPhase = import ./nix/elm-home.nix {
    inherit pkgs elm;
    projects = [{ elmJson = ./elm.json; sources = import ./elm-srcs.nix; }];
  } + ''
    elm make src/Main.elm --optimize --output=elm.js
    uglifyjs elm.js --compress "pure_funcs=[F2,F3,F4,F5,F6,F7,F8,F9,A2,A3,A4,A5,A6,A7,A8,A9],pure_getters,keep_fargs=false,unsafe_comps,unsafe" \
      | uglifyjs --mangle --output elm.min.js
  '';
  installPhase = ''
    mkdir -p $out
    cp elm.min.js $out/
    cp ${editor.license} $out/LineEditor-LICENSE
  '';
}
