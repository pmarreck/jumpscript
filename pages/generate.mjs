import {kit} from './kit.mjs'
import fs from 'node:fs'
import {execFileSync} from 'node:child_process'

const read = path => fs.readFileSync(path, 'utf8')
const md = read('README.md')
const html = input => execFileSync('pandoc', ['-f','gfm','-t','html5','--wrap=none'], {input, encoding:'utf8'})
const escape = s => s.replaceAll('&','&amp;').replaceAll('<','&lt;')
const block = language => escape(md.split('```' + language + '\n')[1].split('\n```')[0])
const bundle = file => execFileSync("esbuild", [file, "--bundle", "--minify-whitespace", "--log-level=error"], {encoding:"utf8"})
const assets = Object.entries(kit()).map(([key, bytes]) => key + ":Uint8Array.from(atob('" + bytes.toString("base64") + "'),c=>c.charCodeAt(0))")
const asset = path => read(process.env.PAGE_DEPS + "/" + path)
const pieces = {
	ELM: read(process.env.ELM_APP + "/elm.min.js"),
	META: JSON.stringify({schema:1, kind:"guide", title:"JumpScript", sources:["README.md"]}).replaceAll("<", "\\u003c"),
	GHOSTTY: asset("ghostty/dist/ghostty-web.umd.cjs"),
	LICENSE: escape(["Ghostty renderer and LineEditor v1", read(process.env.ELM_APP + "/LineEditor-LICENSE"), "ghostty-web", asset("ghostty/LICENSE"), "Ghostty, Zig, zigcc/play", asset("licenses"), "@bjorn3/browser_wasi_shim", asset("wasi/LICENSE-MIT")].join("\n")),
	WORKER: bundle("worker.mjs"),
	MAIN: bundle("main.mjs"),
	KIT: "self.kit={" + assets.join(",") + "}",
	LEAD: html(md.split('\n\n')[1]),
	SCRIPT: block('zig'),
	CONSOLE: block('console'),
	GUIDE: html(md.slice(md.indexOf('Change `width`'), md.indexOf('## Running scripts'))),
}
fs.writeFileSync('README.html', read('page.html').replace(/@@([A-Z]+)@@/g, (_, key) => pieces[key]))
