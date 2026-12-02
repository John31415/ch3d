
import { describe, expect, it } from 'vitest'
import { createOperationStats } from './operationStats.js'

describe('createOperationStats', () => {
    it('initializes every counter to zero', () => {
        const stats = createOperationStats()
        const snapshot = stats.snapshot()

        expect(Object.values(snapshot).every(value => value === 0)).toBe(true)
    })

    it('increments counters', () => {
        const stats = createOperationStats()

        stats.increment('orientationTests')
        stats.increment('orientationTests', 4)
        stats.increment('createdFaces', 3)

        expect(stats.snapshot().orientationTests).toBe(5)
        expect(stats.snapshot().createdFaces).toBe(3)
    })

    it('returns independent snapshots', () => {
        const stats = createOperationStats()

        const snapshot = stats.snapshot()
        snapshot.orientationTests = 100

        expect(stats.snapshot().orientationTests).toBe(0)
    })

    it('resets all counters', () => {
        const stats = createOperationStats()

        stats.increment('orientationTests', 10)
        stats.increment('createdFaces', 5)
        stats.reset()

        expect(Object.values(stats.snapshot()).every(value => value === 0)).toBe(true)
    })

    it('rejects invalid increments', () => {
        const stats = createOperationStats()

        expect(() => stats.increment('unknown')).toThrow()
        expect(() => stats.increment('orientationTests', -1)).toThrow()
    })
})
