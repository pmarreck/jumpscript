import assert from 'node:assert/strict'
import {chromium} from './package/index.mjs'
import {pathToFileURL} from 'node:url'
const url = process.argv[2] || pathToFileURL('README.html').href

// Advance the browser clock by one Ghostty 0.4 blink interval per sample.
async function cursorCycle(page, expected) {
	const blinkMs = 530
	const states = []
	// Sample after the next paint, away from the interval boundary.
	await page.clock.runFor(Math.floor(blinkMs / 2))
	for (const _ of expected) {
		await page.clock.runFor(blinkMs)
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
	for (const width of [375,1280]) {
		const mobile = width < 500
		const page = await browser.newPage({viewport:{width,height:900}, hasTouch:mobile})
		await page.clock.install({time:new Date('2026-01-01T00:00Z')})
		await page.clock.pauseAt(new Date('2026-01-01T00:01Z'))
		await page.goto(url)
		await page.locator('#tty canvas').first().waitFor()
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
		const editor = await page.locator('#source').boundingBox()
		assert.ok(editor.width > (mobile ? 300 : 450), 'Readable source width at ' + width + ': ' + editor.width)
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
	await linked.close()
	const fallback = await browser.newPage({javaScriptEnabled:false, viewport:{width:360,height:760}})
	await fallback.goto(url)
	assert.ok(await fallback.locator("#fixture").isVisible())
	assert.match(await fallback.locator("#example").innerText(), /24 tiles/)
	assert.equal(await fallback.locator("#run").isVisible(), false)
	console.log("No-script fallback passed")
} finally {
	await browser.close()
}
