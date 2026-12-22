import {openGhostty} from './ghostty.mjs'

async function terminal(host, signal) {
	await GhosttyWeb.init()
	signal.throwIfAborted()
	const term = new GhosttyWeb.Terminal({
		cols:36, rows:8, fontSize:15,
		theme:{background:'#193549',foreground:'#fff',yellow:'#ffc600',cursor:'#a5ff90',cursorAccent:'#193549'},
	})
	const prompt = openGhostty(term, host, {
		autoFocus:true,
		label:'JumpScript command',
		onData:detail => host.dispatchEvent(new CustomEvent('keys', {detail})),
		onPaste:detail => host.dispatchEvent(new CustomEvent('insert', {detail})),
	})
	signal.addEventListener('abort', prompt.dispose, {once:true})
	// Keep the full transcript in Elm. Ghostty only needs the visible rows.
	return frame => prompt.paint({...frame, output:frame.output.slice(-term.rows)})
}

export class Prompt extends HTMLElement {
	disconnectedCallback() {
		this.controller.abort()
		this.draw = undefined
	}
	set screen(frame) {
		this.current = frame
		this.draw?.(frame)
	}
	async connectedCallback() {
		this.controller = new AbortController()
		const {signal} = this.controller
		try {
			this.draw = await terminal(this, signal)
			this.draw(this.current)
		} catch {
			if (signal.aborted) return
			this.dispatchEvent(new Event("unavailable"))
		}
	}
}
