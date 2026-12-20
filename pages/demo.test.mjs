import test from 'node:test'
import assert from 'node:assert/strict'
import {request, bounded, capture, dispatch} from './demo.mjs'

const cached = {source:'first', artifact:Uint8Array.of(1)}
test('unchanged scripts send only the artifact to the worker', () => {
	assert.deepEqual(request('first', cached), {phase:'Cached', artifact:cached.artifact})
})

test('an edit replaces the artifact with new source', () => {
	assert.deepEqual(request('second', cached), {phase:'Rebuild', source:'second'})
})

test('empty cache starts the first build', () => {
	assert.deepEqual(request('first'), {phase:'First build', source:'first'})
})

test('Wasm memory cannot grow beyond its assigned pages', () => {
	// (module (memory (export "memory") 1))
	const wasm = Uint8Array.of(0,97,115,109,1,0,0,0,5,3,1,0,1,7,10,1,6,109,101,109,111,114,121,2,0)
	const {memory} = new WebAssembly.Instance(bounded(wasm, 2)).exports
	assert.equal(memory.grow(1), 1)
	assert.throws(() => memory.grow(1), RangeError)
})

test('split writes stop at the output limit', () => {
	const log = capture(2)
	log.write(Uint8Array.of(65,66))
	assert.throws(() => log.write(Uint8Array.of(67)), /Output limit/)
})

test('aborting immediately disposes a busy worker', async () => {
	const control = new AbortController()
	let stopped = false
	const worker = {postMessage() {}, terminate() { stopped = true }}
	const job = dispatch(worker, {}, control.signal)
	control.abort()
	await assert.rejects(job, /aborted/i)
	assert.equal(stopped, true)
})

test('a completed worker returns its result and is disposed', async () => {
	const worker = {
		postMessage() { this.onmessage({data:'done'}) },
		terminate() { this.stopped = true },
	}
	assert.equal(await dispatch(worker, {}, new AbortController().signal), 'done')
	assert.equal(worker.stopped, true)
})

test('worker errors reach the caller for display', async () => {
	const worker = {postMessage() { this.onerror({message:'bad Zig'}) }, terminate() {}}
	await assert.rejects(dispatch(worker, {}, new AbortController().signal), /bad Zig/)
})
