import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { computeConvexHull3D } from './algorithm.js'
import { generateRandomPointCloud, createSeededRandom } from '../geometry/pointCloud.js'

const cloud = () =>
    generateRandomPointCloud(30, { min: -1, max: 1, random: createSeededRandom(42) })

describe('onStep', () => {
    it('is called once after initialization and once per inserted point', () => {
        const calls = []
        computeConvexHull3D(cloud(), {
            random: createSeededRandom(7),
            onStep: ({ index, processedPoints, remainingPoints }) =>
                calls.push([index, processedPoints.length, remainingPoints.length]),
        })
        assert.equal(calls.length, 27)
        assert.deepEqual(calls[0], [-1, 4, 26])
        assert.deepEqual(calls.at(-1), [25, 30, 0])
        calls.forEach(([, processed, remaining], k) => {
            assert.equal(processed, 4 + k)
            assert.equal(processed + remaining, 30)
        })
    })

    it('does not change the result', () => {
        const a = computeConvexHull3D(cloud(), { random: createSeededRandom(7) })
        const b = computeConvexHull3D(cloud(), {
            random: createSeededRandom(7),
            onStep: () => { },
        })
        assert.deepEqual(a.insertionOrder, b.insertionOrder)
        assert.equal(a.hull.faces.length, b.hull.faces.length)
        assert.equal(a.steps.length, b.steps.length)
    })
})