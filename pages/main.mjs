import {Prompt} from "./terminal.mjs"
import {dispatch} from './demo.mjs'

const q = selector => document.querySelector(selector)

function workerFor(job) {
	const code = [q('#worker').textContent]
	if (job.source !== undefined) code.push(q('#kit').textContent)
	const url = URL.createObjectURL(new Blob(code, {type:'text/javascript'}))
	try {
		return new Worker(url)
	} finally {
		URL.revokeObjectURL(url)
	}
}

if (window.Worker && window.WebAssembly && window.DecompressionStream && AbortSignal.timeout && AbortSignal.any) {
	customElements.define("jump-terminal", Prompt)
	const app = Elm.Main.init({
		node:q('#demo'),
		flags:{source:q('#fixture').textContent, transcript:q('#example').textContent},
	})
	let artifact
	let active
	app.ports.readFile.subscribe(async id => {
		const input = q("#open-source")
		const file = input.files[0]
		input.value = ""
		try {
			app.ports.incoming.send({id, output:await file.text()})
		} catch (error) {
			app.ports.incoming.send({id, error:error.message})
		}
	})
	app.ports.cancel.subscribe(id => {
		if (active?.id === id) active.control.abort()
	})
	app.ports.launch.subscribe(async ({id, source, args, stdin}) => {
		const job = source === null ? {artifact, args, stdin} : {source, args, stdin}
		const control = new AbortController()
		active = {id, control}
		const signal = AbortSignal.any([control.signal, AbortSignal.timeout(20000)])
		try {
			const reply = await dispatch(workerFor(job), job, signal)
			if (!(reply.artifact instanceof Uint8Array)) throw Error('Invalid compiler artifact')
			artifact = reply.artifact
			app.ports.incoming.send({id, output:reply.output})
		} catch (error) {
			if (!control.signal.aborted) app.ports.incoming.send({id, error:error.message})
		} finally {
			if (active?.id === id) active = undefined
		}
	})
}
