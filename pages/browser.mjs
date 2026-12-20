// Integration checks against a standalone page or its deployed URL.
import assert from 'node:assert/strict'
import {chromium} from './package/index.mjs'
import {pathToFileURL} from 'node:url'

const url = process.argv[2] || pathToFileURL('README.html').href
const browser = await chromium.launch({executablePath:process.env.CHROMIUM})
try {
	const page = await browser.newPage()
	const workers = []
	page.on("worker", worker => workers.push(worker.url()))
	const errors = []
	page.on("pageerror", error => errors.push(error.message))
	page.on("console", msg => { if (msg.type() === "error") errors.push(msg.text().slice(0,200)) })
	await page.goto(url)
	await page.context().setOffline(true)
	assert.ok(await page.locator("#tty").count(), "Missing Ghostty terminal")
	await page.locator("#tty canvas").first().waitFor()
	assert.ok(await page.locator("#tty:focus-within").count(), "Focus the desktop terminal")
	const run = page.locator('#run')
	assert.ok(await run.count(), 'Missing Run control')
	await run.click()
	await page.locator("#tty").evaluate(host => host.dispatchEvent(new Event("execute")))
	await page.getByText('First build', {exact:true}).waitFor()
	assert.equal(await page.locator('#result').innerText(), '24 tiles\n')
	assert.equal(await page.locator('#exit').textContent({timeout:2000}), 'Exit 0')
	assert.equal(workers.length, 1, "A terminal command during a build must not spawn a second worker")
	console.log('First build passed')
	if (process.env.CAPTURE) {
		await page.setViewportSize({width:1200,height:630})
		await page.evaluate(() => window.scrollTo(0, document.querySelector("header").offsetHeight))
		await page.screenshot({path:process.env.CAPTURE})
	}
	await run.click()
	await page.locator('#status').getByText('Cached', {exact:true}).waitFor()
	const source = page.locator('#source')
	const initial = await source.inputValue()
	await source.fill(initial.replace('width = 6', 'width = 8'))
	await run.click()
	await page.getByText('Rebuild', {exact:true}).waitFor()
	assert.equal(await page.locator('#result').textContent(), '32 tiles\n')
	console.log('Cache and edit passed')
	await page.locator('#reset').click()
	await page.locator('#status').getByText('Example', {exact:true}).waitFor()
	assert.equal(await source.inputValue(), initial)
	assert.equal(await page.locator('#status').innerText(), 'Example')
	await run.click()
	await page.locator('#stop').click()
	await page.locator('#status').getByText('Stopped', {exact:true}).waitFor()
	assert.equal(await page.locator('#status').innerText(), 'Stopped')
	console.log('Reset and stop passed')
	assert.equal(await page.locator('#result').textContent(), '')
	await source.fill('not valid Zig')
	await run.click()
	await page.getByText('Error', {exact:true}).waitFor()
	assert.match(await page.locator('#result').textContent(), /main.zig/)
	await page.locator('#reset').click()
	await page.locator('#status').getByText('Example', {exact:true}).waitFor()
	await page.locator('#tty').click()
	await page.keyboard.type('run')
	await page.keyboard.press('Enter')
	await page.getByText('First build', {exact:true}).waitFor()
	console.log('Compiler diagnostics and terminal passed')
	await run.click()
	await page.getByText('Cached', {exact:true}).waitFor()
	await source.fill(initial.replace('width = 6', 'width = 9'))
	await run.click()
	await page.locator('#stop').click()
	await page.locator('#status').getByText('Stopped', {exact:true}).waitFor()
	assert.equal(await page.locator('#result').textContent(), '', 'Stop clears stale results')
	await source.fill(`const std = @import("std");
pub fn main(init: std.process.Init.Minimal) !void {
    const args = try init.args.toSlice(std.heap.page_allocator);
    for (args[1..]) |arg| std.debug.print("[{s}]", .{arg});
}`)
	const args = page.locator('#args')
	await args.fill('--label\noat milk')
	await run.click()
	await page.getByText('Rebuild', {exact:true}).waitFor()
	assert.equal(await page.locator('#result').textContent(), '[--label][oat milk]')
	await args.fill('strawberry')
	await run.click()
	await page.locator('#status').getByText('Cached', {exact:true}).waitFor()
	assert.equal(await page.locator('#result').textContent(), '[strawberry]')
	console.log('Custom argv and cached arguments passed')
	await source.fill(`const std = @import("std");
pub fn main() void {
    var bytes: [64]u8 = undefined;
    var vec = std.os.wasi.iovec_t{ .base = &bytes, .len = bytes.len };
    var n: usize = 0;
    if (std.os.wasi.fd_read(0, @ptrCast(&vec), 1, &n) == .SUCCESS)
        std.debug.print("{s}", .{bytes[0..n]});
}`)
	await page.locator('#stdin').fill('cobalt sky')
	await run.click()
	await page.getByText('Rebuild', {exact:true}).waitFor()
	assert.equal(await page.locator('#result').textContent(), 'cobalt sky')
	console.log('Standard input passed')
	const upload = page.locator('#open-source')
	await upload.setInputFiles({name:'sample.zig', mimeType:'text/plain', buffer:Buffer.from(initial)})
	await page.waitForFunction(expected => document.querySelector('#source').value === expected, initial)
	await upload.setInputFiles({name:'big.zig', mimeType:'text/plain', buffer:Buffer.alloc(8193)})
	await page.getByText('Error', {exact:true}).waitFor()
	assert.match(await page.locator('#result').textContent(), /8192/)
	assert.equal(await source.inputValue(), initial)
	console.log('Local source file and size limit passed')
	assert.deepEqual(errors, [], "Unexpected browser errors")
} finally {
	await browser.close()
}
