import {bounded, capture} from './demo.mjs'
import {WASI, PreopenDirectory, OpenFile, File, Directory, ConsoleStdout} from './wasi/dist/index.js'

async function library(bytes) {
	const stream = new Blob([bytes]).stream().pipeThrough(new DecompressionStream('gzip'))
	const root = new Map()
	for (const [path, data] of await new Response(stream).json()) {
		const parts = path.split('/')
		const name = parts.pop()
		let dir = root
		for (const part of parts) {
			if (!dir.has(part)) dir.set(part, new Directory(new Map()))
			dir = dir.get(part).contents
		}
		dir.set(name, new File(Uint8Array.from(atob(data), c => c.charCodeAt(0))))
	}
	return root
}

function execute(bytes, args, mounts, stdin = '') {
	const output = capture(8192)
	const sink = new ConsoleStdout(output.write)
	const wasi = new WASI(args, [], [new OpenFile(new File(new TextEncoder().encode(stdin))), sink, sink, ...mounts], {debug:false})
	const pagesPerMiB = 16
	const limitMiB = mounts.length ? 256 : 32
	const instance = new WebAssembly.Instance(bounded(bytes, limitMiB * pagesPerMiB), {
		wasi_snapshot_preview1: wasi.wasiImport,
	})
	const code = wasi.start(instance)
	if (code) throw Error(['Exit ' + code, output.text()].filter(Boolean).join('\n'))
	return output.text()
}

export async function compile(script, {zig, rt, library: archive}) {
	const source = script.replace(/^#!\/usr\/bin\/env -S jumpscript Zig\n/, '')
	const cwd = new PreopenDirectory('.', new Map([
		['main.zig', new File(new TextEncoder().encode(source))],
		['libcompiler_rt.a', new File(rt)],
	]))
	execute(zig, ['zig', 'build-exe', 'main.zig', 'libcompiler_rt.a',
		'-fno-compiler-rt', '-fno-entry', '-OReleaseFast'], [
		cwd, new PreopenDirectory('/lib', await library(archive)),
		new PreopenDirectory('/cache', new Map()),
	])
	return cwd.dir.contents.get('main.wasm').data
}

export function run(bytes, args = [], stdin) {
	return execute(bytes, ['./tiles', ...args], [], stdin)
}
