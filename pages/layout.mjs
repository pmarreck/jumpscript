import assert from 'node:assert/strict'
import {chromium} from './package/index.mjs'
import {checkPulse} from './frames.mjs'
import {verifyRenderer} from './renderer-check.mjs'
import {pathToFileURL} from 'node:url'
const url = process.argv[2] || pathToFileURL('README.html').href

async function pulse(page) {
	await page.addInitScript(() => {
		// Capture the actual prompt at startup without exposing it in production.
		const define = customElements.define
		customElements.define = function (name, ...args) {
			if (name === 'jump-terminal') {
				const proto = GhosttyWeb.Terminal.prototype
				const open = proto.open
				proto.open = function (host) {
					window.promptTerm = this
					return open.call(this, host)
				}
			}
			return define.call(this, name, ...args)
		}
		window.frameTime = 0
		performance.now = () => window.frameTime
	})
	await page.goto(url)
	await page.locator('#tty canvas').first().waitFor()
	const colors = await page.evaluate(`(${checkPulse})(window.promptTerm, document.querySelector('#tty'), t => window.frameTime = t)`)
	console.log('JumpScript cursor at 0, 250, 500, 750 and 1000 ms', colors)
}

async function block(page) {
	// Flush Elm and Ghostty's animation frames on the controlled clock.
	await page.clock.runFor(48)
	return page.locator('#tty canvas').first().evaluate(canvas => {
		const {width, height} = canvas
		const pixels = canvas.getContext('2d').getImageData(0, 0, width, height).data
		let x = width, y = height, right = -1, bottom = -1
		for (let i = 0; i < pixels.length; i += 4) {
			if (pixels[i] !== 0xa5 || pixels[i+1] !== 0xff || pixels[i+2] !== 0x90) continue
			const col = i / 4 % width, row = Math.floor(i / 4 / width)
			x = Math.min(x, col)
			y = Math.min(y, row)
			right = Math.max(right, col)
			bottom = Math.max(bottom, row)
		}
		if (right < 0) throw Error('No painted block')
		return [Math.round(x / (right - x + 1)), Math.round(y / (bottom - y + 1))]
	})
}

async function editing(page) {
	await page.clock.install({time:new Date('2026-01-01T00:00Z')})
	await page.clock.pauseAt(new Date('2026-01-01T00:01Z'))
	await page.goto(url)
	await page.locator('#tty canvas').first().waitFor()
	const [start, row] = await block(page)
	assert.equal(start, 2)
	await page.keyboard.type('rn')
	await page.keyboard.press('ArrowLeft')
	assert.deepEqual(await block(page), [3, row], 'Left places the block over n')
	await page.keyboard.press('Home')
	await page.keyboard.press('ArrowLeft')
	await page.keyboard.press('Backspace')
	assert.deepEqual(await block(page), [2, row], 'Protect the prompt prefix')
	await page.keyboard.press('End')
	await page.keyboard.press('ArrowRight')
	await page.keyboard.press('Delete')
	assert.deepEqual(await block(page), [4, row])
	await page.keyboard.press('Enter')
	await page.keyboard.type('draft')
	await page.keyboard.press('ArrowLeft')
	await page.keyboard.press('ArrowUp')
	assert.deepEqual(await block(page), [4, 1], 'Recall rn')
	await page.keyboard.press('ArrowDown')
	assert.deepEqual(await block(page), [6, 1], 'Restore the draft cursor')
	await page.keyboard.press('End')
	assert.deepEqual(await block(page), [7, 1], 'Restore all five characters')
	await page.keyboard.type('a'.repeat(22))
	await page.keyboard.press('ArrowLeft')
	assert.deepEqual(await block(page), [28, 1])
	await page.setViewportSize({width:320,height:800})
	await page.waitForFunction(() => document.querySelector('#tty canvas').width < 320)
	assert.deepEqual(await block(page), [2, 2], 'Wrap after 26 columns')
	await page.keyboard.press('Home')
	assert.deepEqual(await block(page), [2, 1], 'Return to the first prompt row')
	await page.keyboard.press('End')
	await page.keyboard.press('ArrowLeft')
	await page.setViewportSize({width:1280,height:800})
	await page.waitForFunction(() => document.querySelector('#tty canvas').width > 320)
	assert.deepEqual(await block(page), [28, 1], 'Resize preserves the insertion point')
	const input = page.locator('#stdin')
	await input.fill('πβ')
	await input.press('ArrowLeft')
	await input.press('a')
	assert.equal(await input.inputValue(), 'πaβ')
	await page.locator('#tty textarea').focus()
	assert.deepEqual(await block(page), [28, 1], 'Refocus keeps the insertion point')
	await page.keyboard.press('Enter')
	await page.keyboard.type('ret')
	await page.keyboard.press('ArrowLeft')
	await page.locator('#tty textarea').evaluate(target => {
		const clipboardData = new DataTransfer()
		clipboardData.setData('text/plain', 'se\r\n')
		target.dispatchEvent(new ClipboardEvent('paste', {clipboardData, bubbles:true, cancelable:true}))
	})
	await page.clock.runFor(48)
	assert.equal(await input.inputValue(), 'πaβ', 'Pasted newline must not submit reset')
	await page.keyboard.press('Enter')
	await page.clock.runFor(48)
	assert.equal(await input.inputValue(), '', 'Enter submits reset after mid-line paste')
	console.log('Painted cursor, history, resize, native input and paste passed')
}

// Step the pulse clock independently of animation frame scheduling.
async function cursorCycle(page, expected) {
	const halfCycle = 500
	const states = []
	for (const _ of expected) {
		await page.evaluate(step => { window.frameTime += step }, halfCycle)
		await page.clock.runFor(48)
		states.push(await page.locator('#tty canvas').first().evaluate(canvas => {
			const pixels = canvas.getContext('2d').getImageData(0, 0, canvas.width, canvas.height).data
			// The terminal theme reserves #a5ff90 for the block.
			const minimumBlockArea = 8 * 8
			let area = 0
			for (let i = 0; i < pixels.length; i += 4) {
				if (pixels[i] === 0xa5 && pixels[i+1] === 0xff && pixels[i+2] === 0x90) area++
			}
			return area >= minimumBlockArea
		}))
	}
	assert.deepEqual(states, expected, 'Painted Ghostty block visibility')
}

const browser = await chromium.launch({executablePath:process.env.CHROMIUM})
try {
	for (const deviceScaleFactor of [1, 1.25, 2]) {
		const sample = await browser.newPage({deviceScaleFactor})
		const errors = []
		sample.on('pageerror', error => errors.push(error.message))
		sample.on('console', msg => { if (msg.type() === 'error') errors.push(msg.text().slice(0,200)) })
		await pulse(sample)
		await verifyRenderer(code => sample.evaluate(code))
		assert.deepEqual(errors, [], 'Renderer errors at scale ' + deviceScaleFactor)
		await sample.close()
	}
	// Keep the block solid for exact cell measurements while editing.
	const prompt = await browser.newPage({reducedMotion:'reduce'})
	await editing(prompt)
	await prompt.close()
	for (const width of [320,375,1280,3440]) {
		const mobile = width < 500
		const page = await browser.newPage({viewport:{width,height:width===3440 ? 1440 : 900}, hasTouch:mobile})
		await page.clock.install({time:new Date('2026-01-01T00:00Z')})
		await page.clock.pauseAt(new Date('2026-01-01T00:01Z'))
		await page.goto(url)
		await page.locator('#tty canvas').first().waitFor()
		await page.evaluate(() => document.fonts.ready)
		await page.evaluate(() => {
			window.frameTime = performance.now()
			performance.now = () => window.frameTime
		})
		await page.clock.runFor(48)
		const font = await page.locator('#tty canvas').first().evaluate(canvas => canvas.getContext('2d').font)
		assert.match(font, /"Berkeley Mono", ui-monospace, monospace/)
		const credit = page.locator('footer a[href="https://usgraphics.com/products/berkeley-mono"]')
		assert.ok(await credit.isVisible(), 'Visible Berkeley Mono credit at ' + width)
		assert.equal(await credit.innerText(), 'Berkeley Mono')
		assert.match(await page.locator('footer').innerText(), /by U\.S\. Graphics Company/)
		assert.equal(await page.locator('#tty:focus-within').count(), mobile ? 0 : 1)
		const transparent = 'rgba(0, 0, 0, 0)'
		assert.notEqual(await page.locator('#source').evaluate(el => getComputedStyle(el).caretColor), transparent)
		assert.deepEqual(await page.locator('#tty, #tty textarea').evaluateAll(elements =>
			elements.map(element => getComputedStyle(element).caretColor)
		), [transparent, transparent], 'Only Ghostty should draw a terminal cursor')
		if (mobile) {
			await cursorCycle(page, [true, true])
		} else {
			await cursorCycle(page, [false, true, false])
			await page.keyboard.type('r')
			assert.deepEqual(await block(page), [3, 5], 'Typing at minimum strength restores the block')
			await page.keyboard.press('Backspace')
			await page.locator('#source').selectText()
			assert.ok(await page.locator('#source').evaluate(el => el.selectionEnd > el.selectionStart))
			await cursorCycle(page, [true, true])
			await page.locator('#tty textarea').focus()
			assert.equal(await page.locator('#tty textarea:focus').count(), 1)
			await cursorCycle(page, [false, true])
			// Model an inactive window that retains the same keyboard target.
			await page.evaluate(() => {
				document.hasFocus = () => false
				window.dispatchEvent(new FocusEvent('blur'))
			})
			await cursorCycle(page, [true, true])
			await page.evaluate(() => {
				delete document.hasFocus
				window.dispatchEvent(new FocusEvent('focus'))
			})
			await cursorCycle(page, [false, true])
			console.log('Focused, blurred and refocused block frames passed')
		}
		if (width === 3440) {
			const demo = await page.locator("#demo").boundingBox()
			const guide = await page.locator("article").boundingBox()
			assert.ok(demo.width > width / 2 && guide.x >= demo.x + demo.width, "Use the extra width for the editor and reference")
		}
		const action = await page.locator("#run").boundingBox()
		assert.ok(action.y + action.height <= page.viewportSize().height, "Run is visible on load at " + width)
		const editor = await page.locator('#source').boundingBox()
		assert.ok(editor.width > (mobile ? width * 0.8 : 450), 'Readable source width at ' + width + ': ' + editor.width)
		assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
		if (process.env.PREVIEW) await page.screenshot({path:process.env.PREVIEW + width + '.png'})
		console.log('Layout passed at', width)
		await page.close()
	}
	const linked = await browser.newPage({viewport:{width:1360,height:860}})
	await linked.goto(url + '#installation')
	await linked.locator('#tty canvas').first().waitFor()
	assert.equal(await linked.locator('#tty:focus-within').count(), 0)
	// Capture Ghostty's copy-on-select without changing the system clipboard.
	const initial = await linked.evaluate(() => {
		Object.defineProperty(navigator, 'clipboard', {value:{writeText:async text => { window.copied = text }}})
		document.querySelector('#tty').scrollIntoView()
		return scrollY
	})
	assert.ok(initial > 0)
	const canvas = await linked.locator('#tty canvas').first().boundingBox()
	const firstRow = canvas.y + 7
	await linked.mouse.move(canvas.x + 3, firstRow)
	await linked.mouse.down()
	const pressed = await linked.evaluate(() => scrollY)
	await linked.mouse.move(canvas.x + 58, firstRow)
	await linked.mouse.up()
	const selected = await linked.evaluate(() => [scrollY, window.copied])
	assert.deepEqual([pressed, ...selected], [initial, initial, '$ chmo'], 'Drag should keep the first line under the pointer')
	console.log('Scrolled terminal selection passed')
	const summary = linked.locator('summary')
	await summary.focus()
	const collapsed = await summary.evaluate(el => getComputedStyle(el).backgroundColor)
	const box = await summary.boundingBox()
	for (const x of [box.x + 4, box.x + box.width - 4]) {
		await linked.mouse.move(x, box.y + box.height / 2)
		assert.equal(await linked.evaluate(([x,y]) => getComputedStyle(document.elementFromPoint(x,y)).cursor, [x,box.y + box.height / 2]), 'pointer')
	}
	await linked.keyboard.press('Enter')
	assert.equal(await linked.locator('details[open]').count(), 1)
	await linked.mouse.move(0,0)
	assert.notEqual(await summary.evaluate(el => getComputedStyle(el).backgroundColor), collapsed, 'Visible expanded state')
	assert.equal(await linked.evaluate(() => {
		const proto = GhosttyWeb.Terminal.prototype
		const dispose = proto.dispose
		let released = false
		proto.dispose = function () {
			released = true
			return dispose.call(this)
		}
		document.querySelector('#tty').remove()
		return released
	}), true, 'Removing the prompt must dispose Ghostty')
	await linked.close()
	const touch = await browser.newPage({hasTouch:true, viewport:{width:375,height:812}})
	await touch.goto(url)
	await touch.locator('summary').tap()
	assert.equal(await touch.locator('details[open]').count(), 1)
	await touch.locator('a[href="#installation"]').tap()
	assert.equal(new URL(touch.url()).hash, '#installation')
	await touch.reload()
	await touch.locator('#installation').waitFor()
	await touch.locator('#tty canvas').first().waitFor()
	assert.equal(await touch.locator('#tty:focus-within').count(), 0)
	await touch.goBack()
	assert.equal(new URL(touch.url()).hash, '')
	await touch.goForward()
	assert.equal(new URL(touch.url()).hash, '#installation')
	await touch.locator('#source').fill('keep this edit')
	await touch.setViewportSize({width:320,height:720})
	assert.equal(await touch.locator('#source').inputValue(), 'keep this edit')
	assert.equal(await touch.locator('#source:focus').count(), 1)
	await touch.close()
	console.log('Touch, reload, history and narrow resize passed')
	const unavailable = await browser.newPage()
	const failures = []
	unavailable.on("pageerror", e => failures.push(e.message))
	await unavailable.addInitScript(() => {
		Object.defineProperty(window, "GhosttyWeb", {
			get:() => ({init:async () => { throw Error("renderer unavailable") }}),
			set:() => {},
		})
	})
	await unavailable.goto(url)
	await unavailable.locator("#source").waitFor({state:"visible"})
	await unavailable.getByText("Terminal unavailable. Using plain text.").waitFor({timeout:3500})
	assert.match(await unavailable.locator('#result').innerText(), /24 tiles/)
	assert.deepEqual(failures, [])
	await unavailable.close()
	const fallback = await browser.newPage({javaScriptEnabled:false, viewport:{width:360,height:760}})
	await fallback.goto(url)
	assert.ok(await fallback.locator("#fixture").isVisible())
	assert.match(await fallback.locator("#example").innerText(), /24 tiles/)
	assert.equal(await fallback.locator("#run").isVisible(), false)
	console.log("No-script fallback passed")
} finally {
	await browser.close()
}
