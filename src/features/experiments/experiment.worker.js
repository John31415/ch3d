import { runHullBatch } from '../../algorithms/experiments/batchExperiment.js'
import { runHullExperiment } from '../../algorithms/experiments/hullExperiment.js'

self.onmessage = ({ data }) => {
    try {
        // Untimed warm-up so the first measured run is not dominated by JIT.
        runHullExperiment({ pointCount: 100, seed: 0, distribution: data.distribution })

        let done = 0
        const batch = runHullBatch({
            ...data,
            onRun: () => self.postMessage({ type: 'progress', done: ++done }),
        })
        self.postMessage({ type: 'done', batch })
    } catch (error) {
        self.postMessage({ type: 'error', message: error.message })
    }
}
