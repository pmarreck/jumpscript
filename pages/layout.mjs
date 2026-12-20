import assert from 'node:assert/strict'
import {chromium} from './package/index.mjs'
import {pathToFileURL} from 'node:url'
const url = process.argv[2] || pathToFileURL('README.html').href
const browser = await chromium.launch({executablePath:process.env.CHROMIUM})
try {
	for (const width of [375,1280]) {
		const mobile = width < 500
		const page = await browser.newPage({viewport:{width,height:900}, hasTouch:mobile})
		await page.goto(url)
		await page.locator('#tty canvas').first().waitFor()
		assert.equal(await page.locator('#tty:focus-within').count(), mobile ? 0 : 1)
		const editor = await page.locator('#source').boundingBox()
		assert.ok(editor.width > (mobile ? 300 : 450), 'Readable source width at ' + width + ': ' + editor.width)
		assert.ok(await page.evaluate(() => document.body.scrollWidth <= innerWidth))
		if (process.env.PREVIEW) await page.screenshot({path:process.env.PREVIEW + width + '.png'})
		console.log('Layout passed at', width)
		await page.close()
	}
	const fallback = await browser.newPage({javaScriptEnabled:false, viewport:{width:360,height:760}})
	await fallback.goto(url)
	assert.ok(await fallback.locator("#fixture").isVisible())
	assert.match(await fallback.locator("#example").innerText(), /24 tiles/)
	assert.equal(await fallback.locator("#run").isVisible(), false)
	console.log("No-script fallback passed")
} finally {
	await browser.close()
}
