import { afterEach, describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { act, cleanup, renderHook } from '@testing-library/react'
import { computeConvexHull3D } from '../algorithms/convex-hull/algorithm.js'
import {
    createSeededRandom,
    generateRandomPointCloud,
} from '../algorithms/geometry/pointCloud.js'
import { useHullPlayback } from './useHullPlayback.js'

afterEach(cleanup)

function snapshotsFor(n, seed) {
    const points = generateRandomPointCloud(n, { random: createSeededRandom(seed) })
    return computeConvexHull3D(points, {
        random: createSeededRandom(seed ^ 0x9E3779B9),
    }).snapshots
}

const position = (p) => `${p.currentIndex}:${p.phaseIndex}`

describe('useHullPlayback: step back and restart', () => {
    it('previous() retraces next() through every (snapshot, phase) position', () => {
        const snapshots = snapshotsFor(12, 42)
        const hook = renderHook(() => useHullPlayback(snapshots))

        const forward = [position(hook.result.current)]
        let guard = 0
        while (!hook.result.current.isLast && guard++ < 5000) {
            act(() => { hook.result.current.next() })
            const cur = hook.result.current
            assert.ok(cur.currentSnapshot === snapshots[cur.currentIndex])
            forward.push(position(cur))
        }
        assert.ok(hook.result.current.isLast)
        assert.ok(guard < 5000)

        const backward = [position(hook.result.current)]
        guard = 0
        while (!hook.result.current.isFirst && guard++ < 5000) {
            act(() => { hook.result.current.previous() })
            backward.push(position(hook.result.current))
        }
        assert.ok(hook.result.current.isFirst)
        assert.ok(guard < 5000)
        assert.deepEqual(backward.reverse(), forward)
    })

    it('next() then previous() after goTo(k) returns to the same position', () => {
        const snapshots = snapshotsFor(12, 7)
        const hook = renderHook(() => useHullPlayback(snapshots))

        act(() => { hook.result.current.goTo(3) })
        const before = position(hook.result.current)
        act(() => { hook.result.current.next() })
        act(() => { hook.result.current.previous() })
        assert.equal(position(hook.result.current), before)
    })

    it('new snapshots (another seed) restart at the initial state', () => {
        const a = snapshotsFor(12, 42)
        const b = snapshotsFor(12, 43)
        const hook = renderHook(({ s }) => useHullPlayback(s), {
            initialProps: { s: a },
        })
        for (let i = 0; i < 5; i++) act(() => { hook.result.current.next() })
        assert.ok(hook.result.current.currentIndex > 0)

        hook.rerender({ s: b })
        const cur = hook.result.current
        assert.equal(cur.currentIndex, 0)
        assert.equal(cur.phaseIndex, -1)
        assert.ok(cur.isFirst)
        assert.ok(cur.isPlaying === false)
        assert.ok(cur.currentSnapshot === b[0])
    })
})