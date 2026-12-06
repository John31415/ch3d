import { describe, it, expect, vi } from 'vitest'
import {
    orient3d,
    classifyPointAgainstFace,
    isVisibleFrom,
} from './orientation.js'

const a = { x: 0, y: 0, z: 0 }
const b = { x: 1, y: 0, z: 0 }
const c = { x: 0, y: 1, z: 0 }

describe('orientation', () => {
    describe('orient3d', () => {
        it('returns a positive value for a point in the positive half-space', () => {
            const p = { x: 0, y: 0, z: 1 }
            expect(orient3d(a, b, c, p)).toBe(1)
        })

        it('returns a negative value for a point in the negative half-space', () => {
            const p = { x: 0, y: 0, z: -1 }
            expect(orient3d(a, b, c, p)).toBe(-1)
        })

        it('returns zero for a coplanar point', () => {
            const p = { x: 0.25, y: 0.25, z: 0 }
            expect(orient3d(a, b, c, p)).toBe(0)
        })

        it('increments orientation statistics when provided', () => {
            const stats = { increment: vi.fn() }

            orient3d(a, b, c, { x: 0, y: 0, z: 1 }, stats)

            expect(stats.increment).toHaveBeenCalledExactlyOnceWith('orientationTests')
        })

        it('works without a statistics object', () => {
            expect(() => orient3d(a, b, c, { x: 0, y: 0, z: 1 })).not.toThrow()
        })
    })

    describe('classifyPointAgainstFace', () => {
        it('classifies a point in the positive half-space', () => {
            expect(classifyPointAgainstFace(a, b, c, { x: 0, y: 0, z: 1 }))
                .toBe('positive')
        })

        it('classifies a point in the negative half-space', () => {
            expect(classifyPointAgainstFace(a, b, c, { x: 0, y: 0, z: -1 }))
                .toBe('negative')
        })

        it('classifies a coplanar point', () => {
            expect(classifyPointAgainstFace(a, b, c, { x: 0.25, y: 0.25, z: 0 }))
                .toBe('coplanar')
        })
    })

    describe('isVisibleFrom', () => {
        it('returns true for a point in the positive half-space', () => {
            expect(isVisibleFrom(a, b, c, { x: 0, y: 0, z: 1 })).toBe(true)
        })

        it('returns false for a point in the negative half-space', () => {
            expect(isVisibleFrom(a, b, c, { x: 0, y: 0, z: -1 })).toBe(false)
        })

        it('returns false for a coplanar point', () => {
            expect(isVisibleFrom(a, b, c, { x: 0.25, y: 0.25, z: 0 })).toBe(false)
        })

        it('increments visibility and orientation statistics', () => {
            const stats = { increment: vi.fn() }

            isVisibleFrom(a, b, c, { x: 0, y: 0, z: 1 }, stats)

            expect(stats.increment).toHaveBeenCalledTimes(2)
            expect(stats.increment).toHaveBeenNthCalledWith(1, 'visibilityTests')
            expect(stats.increment).toHaveBeenNthCalledWith(2, 'orientationTests')
        })
    })
})