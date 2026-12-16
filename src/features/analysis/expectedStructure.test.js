import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { sampleCreatedFaces } from './expectedStructure.js'
import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { createOperationStats } from '../../algorithms/experiments/operationStats.js'
import {
    generateRandomPointCloud,
    createSeededRandom,
} from '../../algorithms/geometry/pointCloud.js'

describe('sampleCreatedFaces', () => {
    it('respects Lemma 11.3 on average (n=30, cloud seed 42, 100 orders)', () => {
        const out = sampleCreatedFaces({ pointCount: 30, cloudSeed: 42, runs: 100 })
        assert.equal(out.bound, 160)
        assert.ok(out.mean <= out.bound, `mean ${out.mean}`)
        assert.ok(out.maxStageMean < 6, `stage mean ${out.maxStageMean}`)
        const sampled = out.histogram.reduce((sum, [, c]) => sum + c, 0)
        assert.equal(sampled, out.samples)
        assert.equal(out.samples, 100 * 26)
    }, 30000)

    it('a stage creates 0 faces or at least 3 (general position)', () => {
        const out = sampleCreatedFaces({ pointCount: 30, cloudSeed: 7, runs: 20 })
        for (const [degree] of out.histogram) {
            assert.ok(degree === 0 || degree >= 3, `degree ${degree}`)
        }
    }, 30000)

    it('4 + stats.createdFaces equals the total from createdFaceIds', () => {
        const cloud = generateRandomPointCloud(30, {
            min: -1, max: 1, random: createSeededRandom(42),
        })
        const stats = createOperationStats()
        const { steps } = computeConvexHull3D(cloud, {
            random: createSeededRandom(5),
            stats,
        })
        const total = 4 + steps.reduce((s, st) => s + st.createdFaceIds.length, 0)
        assert.equal(4 + stats.snapshot().createdFaces, total)
    })

    it('rejects a non-positive number of runs', () => {
        assert.throws(() => sampleCreatedFaces({ pointCount: 10, cloudSeed: 1, runs: 0 }))
    })
})