import { act, cleanup, renderHook } from '@testing-library/react'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { INITIAL_CONFIG, parseConfig } from './config.js'
import { useExperimentRunner } from './useExperimentRunner.js'

afterEach(cleanup)

const config = { pointCounts: [20], repetitions: 2, baseSeed: 42, distribution: 'cube' }

function setup() {
    const worker = { postMessage: vi.fn(), terminate: vi.fn() }
    const view = renderHook(() => useExperimentRunner(() => worker))
    act(() => view.result.current.run(config))
    return { worker, ...view }
}

describe('parseConfig', () => {
    it('accepts the initial form', () => {
        expect(parseConfig(INITIAL_CONFIG).config.pointCounts).toEqual([50, 100, 200, 400])
    })

    it.each([
        { pointCounts: '' }, { pointCounts: '3' }, { pointCounts: '1601' },
        { pointCounts: '20, 20' }, { repetitions: '0' }, { repetitions: '31' }, { baseSeed: '-1' },
    ])('rejects %o', patch => {
        expect(typeof parseConfig({ ...INITIAL_CONFIG, ...patch }).error).toBe('string')
    })
})

describe('useExperimentRunner', () => {
    it('reports progress and the finished batch', () => {
        const { worker, result } = setup()
        expect(result.current.total).toBe(2)

        act(() => worker.onmessage({ data: { type: 'progress', done: 1 } }))
        expect(result.current.done).toBe(1)

        act(() => worker.onmessage({ data: { type: 'done', batch: { id: 1 } } }))
        expect(result.current.status).toBe('done')
        expect(worker.terminate.mock.calls.length).toBe(1)
    })

    it('terminates the worker on cancel, error and unmount', () => {
        const cancelled = setup()
        act(() => cancelled.result.current.cancel())
        expect(cancelled.result.current.status).toBe('cancelled')

        const failed = setup()
        act(() => failed.worker.onerror({ message: 'boom' }))
        expect(failed.result.current.error).toBe('boom')

        const unmounted = setup()
        unmounted.unmount()

        for (const { worker } of [cancelled, failed, unmounted]) {
            expect(worker.terminate.mock.calls.length).toBe(1)
        }
    })
})
