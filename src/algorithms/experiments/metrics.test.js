import { describe, expect, it } from 'vitest'
import { computeConvexHull3D } from '../convex-hull/algorithm.js'
import { DISTRIBUTIONS, generateDistribution } from '../geometry/distributions.js'
import { createSeededRandom } from '../geometry/pointCloud.js'
import { runHullBatch } from './batchExperiment.js'
import { runHullExperiment } from './hullExperiment.js'

function det(a, b, c, d) {
    const [u, v, w] = [b, c, d].map(p => [p.x - a.x, p.y - a.y, p.z - a.z])
    return u[0] * (v[1] * w[2] - v[2] * w[1])
        - u[1] * (v[0] * w[2] - v[2] * w[0])
        + u[2] * (v[0] * w[1] - v[1] * w[0])
}

// Sum over horizon edges of |P(f1) U P(f2)|, recomputed from the definition.
function conflictSumByDefinition(points, { steps, snapshots }) {
    const at = new Map(points.map(p => [p.id, p.position]))
    const first = snapshots.length - steps.length
    let total = 0

    steps.forEach((step, i) => {
        const { faces } = snapshots[first + i - 1]
        const ids = [...new Set(faces.flatMap(f => f.vertexIds))]
        const inside = {}
        for (const axis of ['x', 'y', 'z']) {
            inside[axis] = ids.reduce((sum, id) => sum + at.get(id)[axis], 0) / ids.length
        }
        const sees = (face, p) => {
            const [a, b, c] = face.vertexIds.map(id => at.get(id))
            return det(a, b, c, p) * det(a, b, c, inside) < 0
        }
        const pending = [at.get(step.pointId), ...step.remainingPoints.map(p => p.position)]

        for (const { from, to } of step.horizon) {
            const pair = faces.filter(f => f.vertexIds.includes(from) && f.vertexIds.includes(to))
            expect(pair.length).toBe(2)
            total += pending.filter(p => pair.some(f => sees(f, p))).length
        }
    })

    return total
}

describe('experiment metrics', () => {
    it.each(DISTRIBUTIONS)('conflictSum matches the definition (%s)', distribution => {
        for (const seed of [1, 7, 42]) {
            const points = generateDistribution(distribution, 40, { random: createSeededRandom(seed) })
            const result = computeConvexHull3D(points, {
                random: createSeededRandom((seed + 2654435769) >>> 0),
            })
            const run = runHullExperiment({ pointCount: 40, seed, distribution })

            expect(run.conflictSum).toBe(conflictSumByDefinition(points, result))
            expect(run.totalCreatedFaces)
                .toBe(4 + result.steps.reduce((sum, s) => sum + s.createdFaceIds.length, 0))
        }
    })

    it.each(DISTRIBUTIONS)('matches the recorded run without snapshots (%s)', distribution => {
        const points = generateDistribution(distribution, 40, { random: createSeededRandom(5) })
        const recorded = computeConvexHull3D(points, {
            random: createSeededRandom((5 + 2654435769) >>> 0),
        })
        const run = runHullExperiment({ pointCount: 40, seed: 5, distribution })
        const last = recorded.snapshots.at(-1)

        expect([run.hullVertices, run.hullEdges, run.hullFaces])
            .toEqual([last.vertices.length, last.edges.length, last.faces.length])
        expect(run.maxActiveFaces)
            .toBe(Math.max(...recorded.snapshots.map(s => s.faces.length)))
    })

    it('keeps the runs of a size when other sizes are added', () => {
        const alone = runHullBatch({ pointCounts: [30], repetitions: 2 })
        const mixed = runHullBatch({ pointCounts: [20, 30], repetitions: 2 })
        const pick = batch => batch.results
            .filter(run => run.pointCount === 30)
            .map(run => [run.seed, run.conflictSum])

        expect(pick(mixed)).toEqual(pick(alone))
    })

    it('computes the sample standard deviation and reports each run', () => {
        let calls = 0
        const batch = runHullBatch({ pointCounts: [30], repetitions: 2, onRun: () => calls++ })
        const [a, b] = batch.results.map(run => run.conflictSum)

        expect(calls).toBe(2)
        expect(batch.summaries[0].metrics.conflictSum.sd).toBeCloseTo(Math.abs(a - b) / Math.SQRT2, 8)
    })
})

describe('bounds on fixed seeds', () => {
    // The bounds hold in expectation; with these seeds the sample means respect them.
    it.each(DISTRIBUTIONS)('keeps the means below Lemmas 11.3 and 11.6 (%s)', distribution => {
        const n = 100
        const { metrics } = runHullBatch({ pointCounts: [n], repetitions: 10, distribution }).summaries[0]

        expect(metrics.totalCreatedFaces.mean).toBeLessThanOrEqual(6 * n - 20)
        expect(metrics.conflictSum.mean).toBeLessThanOrEqual(48 * n * Math.log(n))
    })
})
