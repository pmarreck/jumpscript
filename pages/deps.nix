{ runCommand, fetchurl }:
let
	ghostty = fetchurl {
		url = "https://registry.npmjs.org/ghostty-web/-/ghostty-web-0.4.0.tgz";
		hash = "sha256-kL9HO2x/Q6teUu6Y2CleBPscawe5KOl5VInfHoy4gC4=";
	};
	vtLicense = fetchurl {
		url = "https://raw.githubusercontent.com/ghostty-org/ghostty/v1.2.3/LICENSE";
		hash = "sha256-OGIRhz5begL2Y65Net+WKFmZ+RYI+PnzH+z9D0CV5vE=";
	};
	zigLicense = fetchurl {
		url = "https://codeberg.org/ziglang/zig/raw/tag/0.16.0/LICENSE";
		hash = "sha256-XFN9aFPgBSmKKF1QjP+axxks6iNXbIQNSFsrWGp/8Xc=";
	};
	playLicense = fetchurl {
		url = "https://raw.githubusercontent.com/zigcc/play/115023be78e158b78286956b0cc07e00c1e6b509/LICENSE";
		hash = "sha256-TRsBgUGiz/saqf5INyRTkgCr466QD4cgQsHi74jahDQ=";
	};
	shim = fetchurl {
		url = "https://registry.npmjs.org/@bjorn3/browser_wasi_shim/-/browser_wasi_shim-0.4.1.tgz";
		hash = "sha256-TX88AL5uDKHLXjmxVhgxHuht22CmLEVnawW4rlT9oQg=";
	};
	compiler = fetchurl {
		url = "https://github.com/zigcc/play/releases/download/compilers/0.16.0.tar.gz";
		hash = "sha256-cvexR2ozeN5JgWQCoaRKoPuP0slyWWCcsksyYQXkMQo=";
	};
in runCommand "jumpscript-page-deps" {} ''
	mkdir -p "$out/lib"
	cd "$out"
	tar xzf ${shim}
	mv package wasi
	tar xzf ${ghostty}
	mv package ghostty
	cat ${vtLicense} ${zigLicense} ${playLicense} > licenses
	tar xzf ${compiler}
	mv zig.*.wasm zig.wasm
	mv libcompiler_rt.*.a libcompiler_rt.a
	tar xzf zig.*.tar.gz
''
