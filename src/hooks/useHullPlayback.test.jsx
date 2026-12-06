
import assert from 'node:assert/strict'
import { afterEach, describe, it, vi } from 'vitest'
import { act, cleanup, renderHook } from '@testing-library/react'
import { useHullPlayback } from './useHullPlayback.js'

const snapshots = [
    { step: 0, inserted: null },
    { step: 1, inserted: true },
    { step: 2, inserted: false },
    { step: 3, inserted: true },
]

afterEach(() => {
    cleanup()
    vi.useRealTimers()
})

describe('useHullPlayback', () => {
    it('initializes at the initial snapshot without an active phase', () => {
        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        assert.equal(result.current.currentIndex, 0)
        assert.equal(result.current.currentSnapshot, snapshots[0])
        assert.equal(result.current.currentPhase, null)
        assert.equal(result.current.phaseIndex, -1)
        assert.equal(result.current.totalPhases, 0)
        assert.equal(result.current.isFirst, true)
        assert.equal(result.current.isLast, false)
        assert.equal(result.current.isPlaying, false)
    })

    it('navigates forward through exterior insertion phases', () => {
        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        act(() => result.current.next())

        assert.equal(result.current.currentIndex, 1)
        assert.equal(result.current.currentPhase.id, 'select-point')
        assert.equal(result.current.totalPhases, 6)

        const expectedPhases = [
            'detect-visible-faces',
            'remove-visible-faces',
            'identify-horizon',
            'create-new-faces',
            'update-structures',
        ]

        for (const phaseId of expectedPhases) {
            act(() => result.current.next())
            assert.equal(result.current.currentPhase.id, phaseId)
        }

        assert.equal(result.current.currentIndex, 1)
    })

    it('uses the correct phases for interior insertions', () => {
        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        act(() => result.current.goTo(2))

        assert.equal(result.current.currentIndex, 2)
        assert.equal(result.current.currentPhase.id, 'process-interior-point')
        assert.equal(result.current.totalPhases, 3)

        act(() => result.current.next())

        assert.equal(result.current.currentIndex, 3)
        assert.equal(result.current.phaseIndex, 0)
        assert.equal(result.current.currentPhase.id, 'select-point')
        assert.equal(result.current.phaseIndex, 0)
        assert.equal(result.current.currentPhase.id, 'select-point')
    })

    it('navigates backward within an insertion and across snapshot boundaries', () => {

        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        act(() => result.current.goTo(2))

        act(() => result.current.previous())
        assert.equal(result.current.phaseIndex, 1)
        assert.equal(result.current.currentPhase.id, 'check-visibility')

        act(() => result.current.previous())
        assert.equal(result.current.phaseIndex, 0)
        assert.equal(result.current.currentPhase.id, 'select-point')

        act(() => result.current.previous())

        assert.equal(result.current.currentIndex, 1)
        assert.equal(result.current.phaseIndex, 5)
        assert.equal(result.current.currentPhase.id, 'update-structures')

    })

    it('does not navigate beyond the first or last phase', () => {
        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        act(() => result.current.previous())

        assert.equal(result.current.currentIndex, 0)
        assert.equal(result.current.phaseIndex, -1)

        act(() => result.current.goTo(3))

        const lastSnapshot = result.current.currentSnapshot
        const lastPhase = result.current.currentPhase

        assert.equal(result.current.isLast, true)

        act(() => result.current.next())

        assert.equal(result.current.currentSnapshot, lastSnapshot)
        assert.equal(result.current.currentPhase, lastPhase)
    })

    it('navigates directly to snapshots and resets to the appropriate phase', () => {
        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        act(() => result.current.goTo(2))

        assert.equal(result.current.currentIndex, 2)
        assert.equal(result.current.phaseIndex, 2)
        assert.equal(result.current.currentPhase.id, 'process-interior-point')

        act(() => result.current.first())

        assert.equal(result.current.currentIndex, 0)
        assert.equal(result.current.phaseIndex, -1)
        assert.equal(result.current.currentPhase, null)

        act(() => result.current.last())

        assert.equal(result.current.currentIndex, 3)
        assert.equal(result.current.phaseIndex, 5)
        assert.equal(result.current.currentPhase.id, 'update-structures')
        assert.equal(result.current.isLast, true)
    })

    it('plays automatically through phases and stops at the end', async () => {
        vi.useFakeTimers()

        const { result } = renderHook(() =>
            useHullPlayback(snapshots, 100),
        )

        act(() => result.current.play())

        assert.equal(result.current.isPlaying, true)

        await act(async () => {
            await vi.advanceTimersByTimeAsync(100)
        })

        assert.equal(result.current.currentIndex, 1)
        assert.equal(result.current.phaseIndex, 0)
        assert.equal(result.current.currentPhase.id, 'select-point')

        await act(async () => {
            await vi.advanceTimersByTimeAsync(100)
        })

        assert.equal(result.current.phaseIndex, 1)
        assert.equal(result.current.currentPhase.id, 'detect-visible-faces')

        act(() => result.current.pause())

        assert.equal(result.current.isPlaying, false)

        const pausedIndex = result.current.currentIndex
        const pausedPhase = result.current.phaseIndex

        await act(async () => {
            await vi.advanceTimersByTimeAsync(500)
        })

        assert.equal(result.current.currentIndex, pausedIndex)
        assert.equal(result.current.phaseIndex, pausedPhase)
    })

    it('restarts playback from the beginning when already at the end', () => {
        const { result } = renderHook(() =>
            useHullPlayback(snapshots),
        )

        act(() => result.current.last())

        assert.equal(result.current.isLast, true)

        act(() => result.current.play())

        assert.equal(result.current.currentIndex, 0)
        assert.equal(result.current.phaseIndex, -1)
        assert.equal(result.current.isPlaying, true)
    })
})
