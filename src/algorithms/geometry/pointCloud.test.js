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


describe('generateRandomPointCloud - custom ranges', () => {
    it('generates coordinates within custom bounds', () => {
        const points = generateRandomPointCloud(10, {
            min: 5,
            max: 10,
            random: () => 0.5,
        })

        expect(points).toHaveLength(10)

        for (const point of points) {
            expect(point.position.x).toBe(7.5)
            expect(point.position.y).toBe(7.5)
            expect(point.position.z).toBe(7.5)
        }
    })

    it('uses three random values per generated point', () => {
        let calls = 0

        generateRandomPointCloud(8, {
            random: () => {
                calls++
                return 0.5
            },
        })

        expect(calls).toBe(24)
    })
})

describe('generateRandomPointCloud - input validation', () => {
    it('rejects negative, fractional, and non-numeric counts', () => {
        for (const count of [-1, 3.5, NaN, Infinity, '10']) {
            expect(() => generateRandomPointCloud(count)).toThrow(RangeError)
        }
    })

    it('rejects equal or reversed coordinate bounds', () => {
        expect(() => generateRandomPointCloud(4, {
            min: 2,
            max: 2,
        })).toThrow(RangeError)

        expect(() => generateRandomPointCloud(4, {
            min: 5,
            max: 2,
        })).toThrow(RangeError)
    })

    it('rejects non-finite coordinate bounds', () => {
        for (const [min, max] of [
            [NaN, 1],
            [0, NaN],
            [-Infinity, 1],
            [0, Infinity],
        ]) {
            expect(() => generateRandomPointCloud(4, {
                min,
                max,
            })).toThrow(RangeError)
        }
    })

    it('rejects a random source that is not a function', () => {
        expect(() => generateRandomPointCloud(4, {
            random: 42,
        })).toThrow(TypeError)

        expect(() => generateRandomPointCloud(4, {
            random: null,
        })).toThrow(TypeError)
    })
})

describe('generateRandomPointCloud - random source validation', () => {
    it('rejects random values outside the interval [0, 1)', () => {
        for (const value of [-0.1, 1, 1.5]) {
            expect(() => generateRandomPointCloud(4, {
                random: () => value,
            })).toThrow(RangeError)
        }
    })

    it('rejects non-finite random values', () => {
        for (const value of [NaN, Infinity, -Infinity]) {
            expect(() => generateRandomPointCloud(4, {
                random: () => value,
            })).toThrow(RangeError)
        }
    })
})

describe('createSeededRandom', () => {
    it('generates values within the interval [0, 1)', () => {
        const random = createSeededRandom(42)

        for (let i = 0; i < 1000; i++) {
            const value = random()

            expect(Number.isFinite(value)).toBe(true)
            expect(value).toBeGreaterThanOrEqual(0)
            expect(value).toBeLessThan(1)
        }
    })

    it('accepts zero and negative integer seeds', () => {
        expect(() => createSeededRandom(0)).not.toThrow()
        expect(() => createSeededRandom(-42)).not.toThrow()
    })
})
