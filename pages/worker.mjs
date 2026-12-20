import {compile, run} from './zig.mjs'

self.onmessage = async ({data}) => {
	try {
		const artifact = data.artifact ?? await compile(data.source, self.kit)
		postMessage({artifact, output:run(artifact, data.args, data.stdin)})
	} catch (error) {
		postMessage({error:error.message})
	}
}
