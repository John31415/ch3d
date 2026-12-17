import { useCallback, useEffect, useRef, useState } from 'react'
import { STRINGS } from './strings.js'

const IDLE = { status: 'idle', done: 0, total: 0, batch: null, error: '' }

const createDefaultWorker = () =>
    new Worker(new URL('./experiment.worker.js', import.meta.url), { type: 'module' })

export function useExperimentRunner(createWorker = createDefaultWorker) {
    const [state, setState] = useState(IDLE)
    const worker = useRef(null)

    const stop = useCallback(() => {
        worker.current?.terminate()
        worker.current = null
    }, [])

    useEffect(() => stop, [stop])

    function fail(message) {
        stop()
        setState({ ...IDLE, status: 'error', error: message })
    }

    function run(config) {
        stop()
        setState({ ...IDLE, status: 'running', total: config.pointCounts.length * config.repetitions })

        try {
            worker.current = createWorker()
            worker.current.onmessage = ({ data }) => {
                if (data.type === 'progress') {
                    setState(previous => ({ ...previous, done: data.done }))
                } else if (data.type === 'done') {
                    stop()
                    setState({ ...IDLE, status: 'done', batch: data.batch })
                } else {
                    fail(data.message)
                }
            }
            worker.current.onerror = event => fail(event.message || STRINGS.workerFailed)
            worker.current.postMessage(config)
        } catch (error) {
            fail(error.message)
        }
    }

    function cancel() {
        stop()
        setState({ ...IDLE, status: 'cancelled' })
    }

    return { ...state, run, cancel, fail }
}
