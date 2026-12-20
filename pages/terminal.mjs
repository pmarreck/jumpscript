// Only named actions cross this boundary. Program text cannot issue terminal controls.
export async function terminal(host, actions) {
	await GhosttyWeb.init()
	// Ghostty calls focus() inside open(), even on touch devices.
	class Terminal extends GhosttyWeb.Terminal {
		focus() { if (this.ready) super.focus() }
	}
	const term = new Terminal({
		cols:36, rows:8, fontSize:15, fontFamily:'"Berkeley Mono", monospace',
		theme:{background:'#193549',foreground:'#fff',yellow:'#ffc600',cursor:'#a5ff90'},
	})
	host.hidden = false
	term.open(host)
	term.ready = true
	const fit = () => term.resize(Math.max(20, Math.floor(host.clientWidth / 10)), 8)
	fit()
	new ResizeObserver(fit).observe(host)
	let line = ''
	function display(text) {
		line = ''
		const plain = text.replace(/[\x00-\x09\x0b-\x1f\x7f-\x9f]/g,'').trimEnd()
		term.write('\x1b[2J\x1b[H' + plain.replaceAll('\n','\r\n') + '\r\n\x1b[33m> \x1b[0m')
	}
	term.onData(data => {
		for (const key of data.slice(0,32)) {
			if (key === '\r' || key === '\n') {
				const command = line
				line = ''
				if (Object.hasOwn(actions, command)) actions[command]()
				else display('Type run or reset.')
			} else if (key === '\x7f' || key === '\b') {
				if (line) { line = line.slice(0,-1); term.write('\b \b') }
			} else if (/[a-z]/.test(key) && line.length < 12) {
				line += key
				term.write(key)
			}
		}
	})
	if (matchMedia('(min-width: 820px) and (pointer: fine)').matches && document.activeElement === document.body && !location.hash) term.focus()
	function syncCursor() {
		term.options.cursorBlink = document.hasFocus() && host.matches(':focus-within')
	}
	host.addEventListener('focusin', syncCursor)
	host.addEventListener('focusout', syncCursor)
	window.addEventListener('blur', syncCursor)
	window.addEventListener('focus', syncCursor)
	syncCursor()
	return display
}
