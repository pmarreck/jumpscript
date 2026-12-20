import {readFileSync, readdirSync} from 'node:fs'
import {gzipSync} from 'node:zlib'

export function kit() {
	const root = process.env.PAGE_DEPS
	const lib = root + '/lib/'
	const files = readdirSync(lib, {recursive:true, withFileTypes:true})
		.filter(entry => entry.isFile())
		.map(entry => {
			const path = entry.parentPath + '/' + entry.name
			return [path.slice(lib.length), readFileSync(path, 'base64')]
		})
	return {
		zig: readFileSync(root + '/zig.wasm'),
		rt: readFileSync(root + '/libcompiler_rt.a'),
		library: gzipSync(JSON.stringify(files)),
	}
}
