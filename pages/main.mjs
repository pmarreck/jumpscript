import {terminal} from './terminal.mjs'
import {request, dispatch} from './demo.mjs'

const q = selector => document.querySelector(selector)
const source = q('#source')
const button = q('#run')
const status = q('#status')
const result = q('#result')
let cached
let display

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

const stop = q('#stop')
const reset = q('#reset')
let control

async function launch() {
	if (control) return
	const script = source.value
	const job = request(script, cached)
	result.textContent = ""
	q("#example").hidden = true
	display?.("$ ./tiles")
	control = new AbortController()
	button.disabled = source.readOnly = true
	stop.hidden = false
	status.textContent = job.artifact ? 'Running…' : 'Compiling…'
	const signal = AbortSignal.any([control.signal, AbortSignal.timeout(20000)])
	try {
		const reply = await dispatch(workerFor(job), job, signal)
		cached = {source:script, artifact:reply.artifact}
		result.textContent = reply.output
		status.textContent = job.phase
	} catch (error) {
		if (error.name === 'AbortError') return
		status.textContent = error.name === 'TimeoutError' ? 'Time limit reached' : 'Error'
		result.textContent = error.message
	} finally {
		control = undefined
		if (q('#example').hidden) display?.("$ ./tiles\n" + result.textContent)
		stop.hidden = true
		button.disabled = source.readOnly = false
	}
}

if (window.Worker && window.WebAssembly && window.DecompressionStream && AbortSignal.timeout && AbortSignal.any) {
	source.defaultValue = q("#fixture").textContent
	q("#fixture").hidden = true
	source.hidden = false
	source.readOnly = button.hidden = reset.hidden = false
	button.onclick = launch
	stop.onclick = () => {
		control?.abort()
		status.textContent = 'Stopped'
	}
	reset.onclick = () => {
		control?.abort()
		cached = undefined
		source.value = source.defaultValue
		status.textContent = 'Example'
		result.textContent = ''
		q('#example').hidden = false
		display?.(q('#example').textContent)
	}
	terminal(q('#tty'), {run:launch, reset:reset.onclick}).then(show => {
		display = show
		q('#hint').hidden = false
		q('#example').classList.add('sr')
		result.classList.add('sr')
		show(result.textContent || q('#example').textContent)
	}).catch(() => { q('#tty').hidden = true })
}
