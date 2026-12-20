import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('the offline kit includes a valid Zig compiler', () => {
	assert.ok(WebAssembly.validate(readFileSync(process.env.PAGE_DEPS + '/zig.wasm')))
})

import {compile, run} from './zig.mjs'
import {kit} from './kit.mjs'
const source = readFileSync('README.md', 'utf8').split('```zig\n')[1].split('\n```')[0]

test('the browser compiler executes the README shebang script', async () => {
	const artifact = await compile(source, kit())
	assert.equal(run(artifact), '24 tiles\n')
})
