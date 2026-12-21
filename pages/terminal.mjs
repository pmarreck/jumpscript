// Program text cannot issue terminal controls.
async function terminal(host, signal) {
	await GhosttyWeb.init()
	signal.throwIfAborted()
	// Ghostty calls focus() inside open(), even on touch devices.
	class Terminal extends GhosttyWeb.Terminal {
		focus() { if (this.ready) super.focus() }
	}
	const term = new Terminal({
		cols:36, rows:8, fontSize:15, fontFamily:getComputedStyle(host).getPropertyValue('--mono').trim(),
		theme:{background:'#193549',foreground:'#fff',yellow:'#ffc600',cursor:'#a5ff90'},
	})
	host.hidden = false
	term.open(host)
	term.ready = true
	const fit = () => {
		term.resize(Math.max(20, Math.floor(host.clientWidth / 10)), 8)
		host.dispatchEvent(new CustomEvent('columns', {detail:term.cols}))
	}
	fit()
	const observer = new ResizeObserver(fit)
	observer.observe(host)
	signal.addEventListener("abort", () => {
		observer.disconnect()
		term.dispose()
	}, {once:true})
	function display({transcript, prompt, line, up, column}) {
		const plain = transcript.replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g,'').trimEnd()
		// Paint a trailing blank to complete a pending wrap at the right margin.
		const lift = up ? '\x1b[' + up + 'A' : ''
		term.write('\x1b[2J\x1b[H' + plain.replaceAll('\n','\r\n') + '\r\n\x1b[33m' + prompt +
			'\x1b[0m' + line + ' ' + lift + '\x1b[' + (column + 1) + 'G')
	}
	term.onData(detail => host.dispatchEvent(new CustomEvent('keys', {detail})))
	// Ghostty normally forwards pasted newlines as keystrokes.
	host.addEventListener('paste', event => {
		event.preventDefault()
		event.stopImmediatePropagation()
		const detail = event.clipboardData?.getData('text/plain') ?? ''
		host.dispatchEvent(new CustomEvent('insert', {detail}))
	}, {capture:true, signal})
	if (matchMedia('(min-width: 820px) and (pointer: fine)').matches && document.activeElement === document.body && !location.hash) term.focus()
	function syncCursor() {
		term.options.cursorBlink = document.hasFocus() && host.matches(':focus-within')
	}
	host.addEventListener('focusin', syncCursor, {signal})
	host.addEventListener('focusout', syncCursor, {signal})
	window.addEventListener('blur', syncCursor, {signal})
	window.addEventListener('focus', syncCursor, {signal})
	syncCursor()
	return display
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
