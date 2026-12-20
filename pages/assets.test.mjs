import test from 'node:test'
import assert from 'node:assert/strict'
import {readFileSync} from 'node:fs'

test('the offline kit includes a valid Zig compiler', () => {
	assert.ok(WebAssembly.validate(readFileSync(process.env.PAGE_DEPS + '/zig.wasm')))
})

import {compile, run} from './zig.mjs'
import {kit} from './kit.mjs'
const source = readFileSync('README.md', 'utf8').split('```zig\n')[1].split('\n```')[0]

test('the browser compiler executes the README shebang script', async () => {
	const artifact = await compile(source, kit())
	assert.equal(run(artifact), '24 tiles\n')
})

test('script arguments reach WASI without shell interpretation', async () => {
	const artifact = await compile(`const std = @import("std");
pub fn main(init: std.process.Init.Minimal) !void {
    const args = try init.args.toSlice(std.heap.page_allocator);
    for (args[1..]) |arg| std.debug.print("[{s}]", .{arg});
}`, kit())
	assert.equal(run(artifact, ['--label', 'oat milk']), '[--label][oat milk]')
})

test('a script reads the supplied standard input', async () => {
	const artifact = await compile(`const std = @import("std");
pub fn main() void {
    var bytes: [64]u8 = undefined;
    var vec = std.os.wasi.iovec_t{ .base = &bytes, .len = bytes.len };
    var n: usize = 0;
    if (std.os.wasi.fd_read(0, @ptrCast(&vec), 1, &n) == .SUCCESS)
        std.debug.print("{s}", .{bytes[0..n]});
}`, kit())
	assert.equal(run(artifact, [], 'blue lake'), 'blue lake')
})

test('a nonzero exit preserves both status and output', async () => {
	const artifact = await compile(`const std = @import("std");
pub fn main() u8 {
    std.debug.print("incomplete", .{});
    return 7;
}`, kit())
	assert.throws(() => run(artifact), /Exit 7\nincomplete/)
})
