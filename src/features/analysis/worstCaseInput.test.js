import { describe, it } from 'vitest'
import assert from 'node:assert/strict'
import { computeConvexHull3D } from '../../algorithms/convex-hull/algorithm.js'
import { validateHull } from '../../algorithms/convex-hull/validateHull.js'
import { createOperationStats } from '../../algorithms/experiments/operationStats.js'
import { IDENTITY_ORDER, worstCasePoints, predictedChecks } from './worstCaseInput.js'

const run = (m, K) => {
    const points = worstCasePoints(m, K)
    const stats = createOperationStats()
    const result = computeConvexHull3D(points, { random: IDENTITY_ORDER, stats })
    return { points, result, stats: stats.snapshot() }
}

describe('worst-case input', () => {
    it('inserts in the intended order and builds a valid hull', () => {
        const { points, result } = run(8, 10)
        assert.deepEqual(
            result.initialTetrahedronIds,
            ['p0', 'p1', 'p2', 'q1'],
        )
        const expected = [
            ...Array.from({ length: 5 }, (_, i) => `p${i + 3}`),
            ...Array.from({ length: 9 }, (_, i) => `q${i + 2}`),
        ]
        assert.deepEqual(result.insertionOrder, expected)
        assert.equal(validateHull(result.hull, points).valid, true)
    })

    it('conflictChecks reaches the predicted lower bound', () => {
        for (const [m, K] of [[6, 8], [10, 20], [20, 40]]) {
            const { stats } = run(m, K)
            assert.ok(
                stats.conflictChecks >= predictedChecks(m, K),
                `m=${m} K=${K}: ${stats.conflictChecks} < ${predictedChecks(m, K)}`,
            )
        }
    })

    it('cubic growth: doubling n multiplies the checks by about 8', () => {
        const checks = [15, 30, 60].map((m) => run(m, 2 * m).stats.conflictChecks)
        const r1 = checks[1] / checks[0]
        const r2 = checks[2] / checks[1]
        assert.ok(r1 > 6 && r1 < 9, `ratio ${r1}`)
        assert.ok(r2 > 6.5 && r2 < 9, `ratio ${r2}`)
    })
})