import {runInNewContext} from "node:vm"
import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('the static guide carries the README opening, script and transcript', () => {
	const html = readFileSync('README.html', 'utf8')
	for (const text of ['Run Zig, Rust, C', '#!/usr/bin/env -S jumpscript Zig', '$ ./tiles\n24 tiles']) {
		assert.ok(html.includes(text), text)
	}
})

test('the demo offers a reset control', () => {
	assert.ok(readFileSync('README.html','utf8').includes('id="reset"'))
})

test('the demo offers a way to stop a running program', () => {
	assert.ok(readFileSync('README.html','utf8').includes('id="stop"'))
})

test('the shared renderer and Elm editor ship with their MIT notice', () => {
	const html = readFileSync('README.html', 'utf8')
	assert.ok(html.includes('Ghostty renderer and LineEditor v1\nMIT License\n\nCopyright (c) 2025 Peter Marreck'))
})

test('Ghostty and the offline runtime ship with license notices', () => {
	const html = readFileSync('README.html','utf8')
	for (const name of ['GhosttyWeb', '2025 Coder', 'Zig contributors', 'zls-in-the-browser', 'browser_wasi_shim']) {
		assert.ok(html.includes(name), name)
	}
})

test('the static page identifies its source and disallows remote connections', () => {
	const html = readFileSync('README.html','utf8')
	const [record] = html.matchAll(/<script type="application\/json" id="frontmatter">(.+?)<\/script>/g)
	assert.ok(record, 'missing frontmatter')
	assert.equal(JSON.parse(record[1]).sources[0], 'README.md')
	assert.ok(html.includes("connect-src data:"))
})

test('a text browser gets a code block before scripts load', () => {
	const html = readFileSync('README.html','utf8')
	assert.ok(html.includes('<pre id="fixture"><code>#!/usr/bin/env -S jumpscript Zig'))
})

test('the page omits build machine paths', () => {
	const html = readFileSync('README.html','utf8')
	assert.equal(/\/nix\/store\/|\/home\/|\/Users\//.test(html), false)
})

test('link previews use the public screenshot', () => {
	const html = readFileSync('README.html','utf8')
	assert.ok(html.includes('property="og:image" content="https://pmarreck.github.io/jumpscript/preview.png"'))
	assert.equal(readFileSync('preview.png').readUInt32BE(16), 1200)
})

test('the browser demo includes the compiled Elm entry point', () => {
	const html = readFileSync('README.html', 'utf8')
	const code = html.split('<script id="elm-app">')[1]?.split('</script>')[0]
	const context = {}
	if (code) runInNewContext(code, context)
	assert.equal(typeof context.Elm?.Main?.init, "function")
})
