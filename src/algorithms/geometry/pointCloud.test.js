import { describe, it, expect } from 'vitest'
import {
    createSeededRandom,
    generateRandomPointCloud,
} from './pointCloud.js'

describe('generateRandomPointCloud', () => {
    it('generates points with unique IDs and finite coordinates within bounds', () => {
        const points = generateRandomPointCloud(100, {
            random: createSeededRandom(42),
        })

        expect(points).toHaveLength(100)
        expect(new Set(points.map(point => point.id)).size).toBe(100)

        for (const point of points) {
            expect(Number.isFinite(point.position.x)).toBe(true)
            expect(Number.isFinite(point.position.y)).toBe(true)
            expect(Number.isFinite(point.position.z)).toBe(true)

            expect(point.position.x).toBeGreaterThanOrEqual(-1)
            expect(point.position.x).toBeLessThan(1)
            expect(point.position.y).toBeGreaterThanOrEqual(-1)
            expect(point.position.y).toBeLessThan(1)
            expect(point.position.z).toBeGreaterThanOrEqual(-1)
            expect(point.position.z).toBeLessThan(1)
        }
    })

    it('produces identical point clouds with the same seed', () => {
        const first = generateRandomPointCloud(20, {
            random: createSeededRandom(123),
        })

        const second = generateRandomPointCloud(20, {
            random: createSeededRandom(123),
        })

        expect(first).toEqual(second)
    })

    it('produces different point clouds with different seeds', () => {
        const first = generateRandomPointCloud(20, {
            random: createSeededRandom(123),
        })

        const second = generateRandomPointCloud(20, {
            random: createSeededRandom(456),
        })

        expect(first).not.toEqual(second)
    })

    it('rejects invalid inputs', () => {
        expect(() => generateRandomPointCloud(3)).toThrow(RangeError)
        expect(() => generateRandomPointCloud(10, {
            min: 2,
            max: 2,
        })).toThrow(RangeError)

        expect(() => createSeededRandom(1.5)).toThrow(TypeError)
    })
})