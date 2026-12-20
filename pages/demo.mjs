export function request(source, cached) {
	if (!cached) return {phase:'First build', source}
	if (source !== cached.source) return {phase:'Rebuild', source}
	return {phase:'Cached', artifact:cached.artifact}
}

// Zig emits one unbounded wasm32 memory. Replace its limits before instantiation.
export function bounded(bytes, maxPages) {
	const memorySection = 5
	let at = 8 // skip magic and version
	function read() {
		let n = 0, shift = 0
		while (bytes[at] & 128) {
			n |= (bytes[at++] & 127) << shift
			shift += 7
		}
		return n | (bytes[at++] << shift)
	}
	while (at < bytes.length) {
		const start = at
		const id = bytes[at++]
		const size = read()
		const end = at + size
		if (id === memorySection) {
			if (read() !== 1 || read() !== 0) break
			const min = at
			if (read() > maxPages) throw Error('Memory limit exceeded')
			const maximum = maxPages < 128 ? [maxPages] : [128 | (maxPages & 127), maxPages >> 7]
			const header = [id, 2 + at - min + maximum.length, 1, 1, ...bytes.subarray(min, at), ...maximum]
			const result = new Uint8Array(start + header.length + bytes.length - end)
			result.set(bytes.subarray(0, start))
			result.set(header, start)
			result.set(bytes.subarray(end), start + header.length)
			return new WebAssembly.Module(result)
		}
		at = end
	}
	throw Error('Unsupported WebAssembly memory layout')
}

export function capture(limit) {
	const bytes = new Uint8Array(limit)
	let used = 0
	return {
		write(data) {
			if (used + data.length > limit) throw Error('Output limit exceeded')
			bytes.set(data, used)
			used += data.length
		},
		text: () => new TextDecoder().decode(bytes.subarray(0, used)),
	}
}

export function dispatch(worker, job, signal) {
	return new Promise((resolve, reject) => {
		signal.addEventListener('abort', () => reject(signal.reason), {once:true})
		worker.onerror = event => reject(Error(event.message))
		worker.onmessage = ({data}) => data.error ? reject(Error(data.error)) : resolve(data)
		worker.postMessage(job)
	}).finally(() => worker.terminate())
}
